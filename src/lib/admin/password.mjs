// Plain JavaScript, so scripts/create-admin.mjs can use the same code as the website.
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

/** @type {(password: string, salt: Buffer, length: number, options: object) => Promise<Buffer>} */
const derive = promisify(scrypt);
const cost = { N: 2 ** 16, r: 8, p: 1, maxmem: 2 ** 28 };

/** @param {string} password */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${(await derive(password.normalize('NFKC'), salt, 32, cost)).toString('hex')}`;
}

/**
 * Takes as long for an unknown account as for a wrong password, so nobody can find out which emails exist.
 * @param {string} password
 * @param {string | undefined} saved
 */
export async function checkPassword(password, saved) {
  const [salt, hash] = (saved ?? `${'00'.repeat(16)}:${'00'.repeat(32)}`).split(':').map((x) => Buffer.from(x, 'hex'));
  const same = timingSafeEqual(await derive(password.normalize('NFKC'), salt, 32, cost), hash);
  return same && Boolean(saved);
}
