'use server';

import { ObjectId } from 'mongodb';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { changePart, history, newId, partTitle } from '@/lib/admin/edit';
import { checkPassword, hashPassword } from '@/lib/admin/password.mjs';
import { isPart, parts, readFields, siteFields, type Item } from '@/lib/admin/schema';
import { admins, endAllSessions, endSession, requireAdmin, startSession, whoIsIn } from '@/lib/admin/session';
import { videoDetails } from '@/lib/admin/youtube';
import { readStored, type Stored } from '@/lib/content';
import { getDb } from '@/lib/db';

// Anyone can call these, not only our own pages. So each one checks who is signed in, and trusts nothing it is given.

type Result = { error?: string };
const WAIT = 15 * 60 * 1000;
const tries = new Map<string, number[]>();

/** Counts wrong passwords per running server, by visitor and by account. */
const tooMany = (key: string, limit: number) => (tries.get(key) ?? []).filter((t) => Date.now() - t < WAIT).length >= limit;
const wrongTry = (key: string) => {
  if (tries.size > 5000) tries.clear();
  tries.set(key, [...(tries.get(key) ?? []).filter((t) => Date.now() - t < WAIT), Date.now()]);
};

export async function signIn(_: Result, form: FormData): Promise<Result> {
  const email = String(form.get('email') ?? '').trim().toLowerCase().slice(0, 200);
  const password = String(form.get('password') ?? '').slice(0, 200);
  if (!email || !password) return { error: 'Please fill in your email and password.' };
  const visitor = `ip:${(await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'local'}`;
  if (tooMany(visitor, 8) || tooMany(email, 30)) return { error: 'Too many tries. Please wait 15 minutes.' };
  let mustChange = false;
  try {
    const admin = await (await admins()).findOne({ _id: email });
    if (!(await checkPassword(password, admin?.password))) {
      wrongTry(visitor);
      wrongTry(email);
      return { error: 'That email and password don’t match.' };
    }
    await startSession(email);
    mustChange = admin!.mustChange;
  } catch (e) {
    console.error('Sign-in failed:', e instanceof Error ? e.name : 'unknown error');
    return { error: 'The database can’t be reached. Please try again.' };
  }
  redirect(mustChange ? '/admin/password' : '/admin');
}

export async function signOut() {
  await endSession();
  redirect('/admin/login');
}

export async function changePassword(_: Result, form: FormData): Promise<Result> {
  // Not requireAdmin: that sends people with a temporary password here.
  const me = await whoIsIn();
  if (!me) redirect('/admin/login');
  const [now, next, again] = ['now', 'next', 'again'].map((n) => String(form.get(n) ?? '').slice(0, 200));
  if (tooMany(me.email, 30)) return { error: 'Too many tries. Please wait 15 minutes.' };
  const all = await admins();
  const admin = await all.findOne({ _id: me.email });
  if (!(await checkPassword(now, admin?.password))) {
    wrongTry(me.email);
    return { error: 'The current password isn’t right.' };
  }
  if (next.length < 10) return { error: 'Please use at least 10 characters for the new password.' };
  if (next === now) return { error: 'Please choose a password you haven’t used before.' };
  if (next !== again) return { error: 'The two new passwords aren’t the same.' };
  await all.updateOne({ _id: me.email }, { $set: { password: await hashPassword(next), mustChange: false } });
  await endAllSessions(me.email);
  await startSession(me.email);
  redirect('/admin?done=password');
}

export async function saveItem(part: string, oldId: string | null, raw: unknown): Promise<Result> {
  const me = await requireAdmin();
  if (!isPart(part)) return { error: 'That didn’t save. Please reload the page.' };
  const info = parts[part];
  const result = readFields(info.fields, raw);
  if ('error' in result) return result;
  const { item } = result;
  const name = String(item[info.name]);

  return changePart(part, me.email, `${oldId ? 'Changed' : 'Added'} “${name}”`, (list, all) => {
    const now = list as unknown as Item[];
    const at = oldId ? now.findIndex((x) => x.id === oldId) : -1;
    if (oldId && at < 0) return `This ${info.one} was removed in the meantime.`;
    // Songs and sets use the YouTube id. The others keep the address they got when they were made.
    if (!item.id) item.id = oldId ?? newId(name, now.map((x) => String(x.id)));

    if (Array.isArray(item.artistIds)) item.artistIds = item.artistIds.filter((id) => all.artists.some((a) => a.id === id));
    if (item.memberOf && (item.memberOf === oldId || !all.artists.some((a) => a.id === item.memberOf))) return 'Please choose another group in “Member of”.';
    if (item.releaseId && !all.releases.some((r) => r.id === item.releaseId)) return 'That page no longer exists. Please choose another one.';
    if (part === 'plans') {
      const keys: string[] = [];
      for (const a of item.addOns as Item[]) keys.push(String((a.id = a.id && !keys.includes(String(a.id)) ? a.id : newId(String(a.label), keys))));
    }
    const list2 = at < 0 ? [...now, item] : now.with(at, item);
    return list2 as unknown as Stored[typeof part];
  });
}

export async function removeItem(part: string, id: string): Promise<Result> {
  const me = await requireAdmin();
  if (!isPart(part)) return { error: 'That didn’t work. Please reload the page.' };
  const item = ((await readStored())[part] as unknown as Item[]).find((x) => x.id === id);
  if (!item) return { error: 'This was already removed.' };
  return changePart(part, me.email, `Removed “${item[parts[part].name]}”`, (list) => {
    return (list as unknown as Item[]).filter((x) => x.id !== id) as unknown as Stored[typeof part];
  });
}

export async function moveItem(part: string, id: string, by: 1 | -1): Promise<Result> {
  const me = await requireAdmin();
  if (!isPart(part) || !parts[part].sorted) return { error: 'That didn’t work. Please reload the page.' };
  return changePart(part, me.email, 'Changed the order', (list) => {
    const now = [...(list as unknown as Item[])];
    const at = now.findIndex((x) => x.id === id);
    const to = at + (by === 1 ? 1 : -1);
    if (at < 0 || to < 0 || to >= now.length) return 'It can’t move further.';
    [now[at], now[to]] = [now[to], now[at]];
    return now as unknown as Stored[typeof part];
  });
}

export async function saveSite(raw: unknown): Promise<Result> {
  const me = await requireAdmin();
  const result = readFields(siteFields, raw);
  if ('error' in result) return result;
  return changePart('site', me.email, 'Changed the site details', (now) => ({ ...now, ...result.item }));
}

export async function restore(id: string): Promise<Result> {
  const me = await requireAdmin();
  const past = ObjectId.isValid(id) ? await (await history()).findOne({ _id: new ObjectId(id) }) : null;
  if (!past) return { error: 'That version no longer exists.' };
  return changePart(past.part, me.email, `Put ${partTitle(past.part)} back to before: ${past.note}`, () => past.data as Stored[typeof past.part]);
}

export async function readVideo(link: string) {
  await requireAdmin();
  return videoDetails(String(link).slice(0, 500));
}

export async function markMessage(id: string, status: 'new' | 'done'): Promise<Result> {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return { error: 'That message no longer exists.' };
  await (await getDb()).collection('submissions').updateOne({ _id: new ObjectId(id) }, { $set: { status: status === 'done' ? 'done' : 'new' } });
  revalidatePath('/admin', 'layout');
  return {};
}

export async function removeMessage(id: string): Promise<Result> {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return { error: 'That message no longer exists.' };
  await (await getDb()).collection('submissions').deleteOne({ _id: new ObjectId(id) });
  revalidatePath('/admin', 'layout');
  return {};
}
