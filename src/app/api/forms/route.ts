import { getContent } from '@/lib/content';
import { getDb } from '@/lib/db';
import { readSubmission } from '@/lib/submission';

const LIMIT = 5;
const WINDOW = 10 * 60 * 1000;
const recent = new Map<string, number[]>();

/** Slows down repeated sending. It counts per running server, so it's a brake, not full spam protection. */
function tooMany(ip: string) {
  const now = Date.now();
  if (recent.size > 5000) recent.clear();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (times.length >= LIMIT) return true;
  recent.set(ip, [...times, now]);
  return false;
}

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(req: Request) {
  if (!req.headers.get('content-type')?.startsWith('application/json')) return fail(415, 'Unsupported request.');
  const text = await req.text();
  if (text.length > 40_000) return fail(413, 'That message is too long.');

  let input;
  try {
    input = JSON.parse(text);
  } catch {
    return fail(400, 'Unsupported request.');
  }
  // People can't see this field. Bots fill it in, so pretend it worked and save nothing.
  if (input?.website) return Response.json({ ok: true });

  const plans = input?.form === 'booking' ? await getContent().then((c) => c.plans, () => null) : [];
  if (!plans) return fail(503, 'That didn’t send.');
  const result = readSubmission(input, plans);
  if ('error' in result) return fail(400, result.error);

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  if (tooMany(ip)) return fail(429, 'You’ve sent several messages already. Please wait ten minutes and try again.');

  try {
    await (await getDb()).collection('submissions').insertOne(result.doc);
    return Response.json({ ok: true }, { status: 201 });
  } catch (e) {
    console.error('Form not saved:', e instanceof Error ? `${e.name}: ${e.message}` : 'unknown error');
    return fail(503, 'That didn’t send.');
  }
}
