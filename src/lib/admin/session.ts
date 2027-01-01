import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { getDb } from '@/lib/db';

export type Admin = { _id: string; password: string; mustChange: boolean; createdAt: Date };
type Session = { _id: string; email: string; expiresAt: Date };

const COOKIE = 'sd_admin';
const DAYS = 7;

export const admins = async () => (await getDb()).collection<Admin>('admins');
const sessions = async () => (await getDb()).collection<Session>('admin_sessions');
// Only a fingerprint of the cookie is saved, so nobody who reads the database can sign in with it.
const print = (token: string) => createHash('sha256').update(token).digest('hex');

export async function startSession(email: string) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + DAYS * 86_400_000);
  const all = await sessions();
  await all.deleteMany({ email, expiresAt: { $lt: new Date() } });
  await all.insertOne({ _id: print(token), email, expiresAt });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await (await sessions()).deleteOne({ _id: print(token) });
  jar.delete(COOKIE);
}

/** Signs the account out everywhere, for example after a password change. */
export async function endAllSessions(email: string) {
  await (await sessions()).deleteMany({ email });
}

/** Who is signed in, or null. */
export const whoIsIn = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const session = await (await sessions()).findOne({ _id: print(token), expiresAt: { $gt: new Date() } });
  if (!session) return null;
  const admin = await (await admins()).findOne({ _id: session.email });
  return admin && { email: admin._id, mustChange: admin.mustChange };
});

/** Every admin page and every admin action calls this first. */
export async function requireAdmin() {
  const admin = await whoIsIn();
  if (!admin) redirect('/admin/login');
  if (admin.mustChange) redirect('/admin/password');
  return admin;
}
