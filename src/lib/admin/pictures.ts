import type { Binary } from 'mongodb';

export const types = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' };
export type Picture = { _id: string; type: keyof typeof types; data: Binary; by: string; createdAt: Date };

/** Looks at the file itself, not at what it claims to be. */
export function typeOf(b: Buffer): Picture['type'] | null {
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.toString('latin1', 1, 4) === 'PNG') return 'png';
  return null;
}
