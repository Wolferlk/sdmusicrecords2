import { randomBytes } from 'node:crypto';
import { Binary } from 'mongodb';
import { typeOf, type Picture } from '@/lib/admin/pictures';
import { whoIsIn } from '@/lib/admin/session';
import { getDb } from '@/lib/db';

const MAX = 4 * 1024 * 1024;
const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Saves a picture from the admin panel. The browser has already made it smaller. */
export async function POST(req: Request) {
  // Only our own pages may send this
  if (req.headers.get('sec-fetch-site') !== 'same-origin') return fail(403, 'Unsupported request.');
  try {
    const admin = await whoIsIn();
    if (!admin || admin.mustChange) return fail(401, 'Please sign in again.');
    if (Number(req.headers.get('content-length')) > MAX) return fail(413, 'That picture is too large.');
    const file = Buffer.from(await req.arrayBuffer());
    if (file.length > MAX) return fail(413, 'That picture is too large.');
    const type = typeOf(file);
    if (!type) return fail(415, 'Please choose a JPG, PNG or WebP picture.');
    const _id = `${randomBytes(9).toString('hex')}.${type}`;
    await (await getDb())
      .collection<Picture>('pictures')
      .insertOne({ _id, type, data: new Binary(file), by: admin.email, createdAt: new Date() });
    return Response.json({ src: `/media/${_id}` }, { status: 201 });
  } catch (e) {
    console.error('Picture not saved:', e instanceof Error ? e.name : 'unknown error');
    return fail(503, 'The picture didn’t upload. Please try again.');
  }
}
