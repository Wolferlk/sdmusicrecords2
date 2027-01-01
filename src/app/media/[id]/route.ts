import { getDb } from '@/lib/db';
import { types, type Picture } from '@/lib/admin/pictures';

/** Pictures uploaded in the admin panel. A picture never changes, so browsers can keep it. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const picture = await (await getDb()).collection<Picture>('pictures').findOne({ _id: id });
  if (!picture) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(picture.data.buffer), {
    headers: {
      'content-type': types[picture.type],
      'cache-control': 'public, max-age=31536000, immutable',
      'x-content-type-options': 'nosniff',
    },
  });
}
