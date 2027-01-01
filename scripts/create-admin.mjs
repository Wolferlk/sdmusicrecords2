// Makes an admin account with a temporary password, which has to be changed at the first sign-in.
//
//   node --env-file=.env.local scripts/create-admin.mjs someone@example.com
//
// It asks for the password, so the password never ends up in a file or in the command history.
// Add --reset to give an existing account a new temporary password.
import { createInterface } from 'node:readline/promises';
import { MongoClient } from 'mongodb';
import { hashPassword } from '../src/lib/admin/password.mjs';

const email = process.argv[2]?.trim().toLowerCase();
const reset = process.argv.includes('--reset');
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Usage: node --env-file=.env.local scripts/create-admin.mjs someone@example.com [--reset]');
  process.exit(1);
}
if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is not set.');
  process.exit(1);
}

const ask = createInterface({ input: process.stdin, output: process.stdout });
const password = await ask.question('Temporary password: ');
ask.close();
if (password.length < 10) {
  console.error('Please use at least 10 characters.');
  process.exit(1);
}

const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
try {
  await client.connect();
  const admins = client.db(process.env.MONGODB_DB || 'sdmusic').collection('admins');
  const secret = { password: await hashPassword(password), mustChange: true };
  if (reset) {
    const { matchedCount } = await admins.updateOne({ _id: email }, { $set: secret });
    console.log(matchedCount ? 'The account has a new temporary password.' : 'There is no account with that email.');
  } else if (await admins.findOne({ _id: email })) {
    console.log('That account already exists. Nothing was changed.');
  } else {
    await admins.insertOne({ _id: email, ...secret, createdAt: new Date() });
    console.log('The account is ready. Sign in at /admin.');
  }
} catch (e) {
  console.error('That didn’t work:', e instanceof Error ? e.name : 'unknown error');
  process.exitCode = 1;
} finally {
  await client.close();
}
