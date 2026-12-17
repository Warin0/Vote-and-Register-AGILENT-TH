import test from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { SCHEMA, check, getData, getPhoto, register, vote } from '../lib/store.ts';
import { clearVotes, exportResults, importCsv, listGuests, removeGuest, setPhoto } from '../lib/admin.ts';

const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2]).toString('base64');
const guest = (n, extra = {}) => ({ email: `${n}@agilent.com`, fullName: n, characterName: `${n}-char`, ...extra });
async function fresh() {
  const db = new PGlite();
  await db.exec(SCHEMA);
  await db.exec(SCHEMA);
  return db;
}
const status = (s) => (err) => err.status === s;

test('register and vote once, even when two requests race', async () => {
  const db = await fresh();
  await register(db, guest('ann', { email: ' Ann@AGILENT.com ', photo: jpeg }));
  await register(db, guest('bob'));
  const [a, b] = (await getData(db)).candidates.map((c) => c.id);
  const results = await Promise.allSettled([vote(db, { email: 'bob@agilent.com', choice: a }), vote(db, { email: 'BOB@agilent.com', choice: b })]);
  assert.deepEqual(results.map((r) => r.status).sort(), ['fulfilled', 'rejected']);
  assert.equal((await check(db, { email: 'bob@agilent.com' })).hasVoted, true);
  const data = await getData(db);
  assert.deepEqual([data.totalRegistered, data.totalVotes, data.candidates[0].rank], [2, 1, 1]);
  assert.doesNotMatch(JSON.stringify(data), /@agilent/);
});

test('rejects bad input', async () => {
  const db = await fresh();
  await register(db, guest('ann', { photo: jpeg }));
  await assert.rejects(register(db, guest('x', { email: 'x@gmail.com' })), status(400));
  await assert.rejects(register(db, guest('x', { photo: Buffer.from('<svg/>').toString('base64') })), status(400));
  await assert.rejects(register(db, guest('x', { photo: Buffer.alloc(600_000, 0xff).toString('base64') })), status(413));
  await assert.rejects(register(db, guest('ann', { photo: jpeg })), status(409));
  await assert.rejects(vote(db, { email: 'no@agilent.com', choice: '1' }), status(403));
  await assert.rejects(vote(db, { email: 'ann@agilent.com', choice: '999' }), status(400));
  await assert.rejects(vote(db, { email: 'ann@agilent.com', choice: '1; drop' }), status(400));
});

test('import from the sheet, add photos, export, remove', async () => {
  const db = await fresh();
  const csv = '\uFEFFTimestamp,Full Name,Character Name,AGILENT EMAIL (Required for Vote)\r\n1,"Lee, Kim",=Hero,Kim@agilent.com\r\n2,Bad,Row,bad@gmail.com\r\n3,Sam,"The ""Boss""",sam@agilent.com\r\n';
  assert.deepEqual(await importCsv(db, csv), { imported: 2, skipped: 1 });
  assert.deepEqual(await importCsv(db, csv), { imported: 2, skipped: 1 });
  assert.equal((await register(db, guest('kim', { photo: jpeg }))).photoAdded, true);
  const [kim, sam] = await listGuests(db);
  assert.equal(kim.full_name, 'Lee, Kim');
  assert.equal((await getPhoto(db, kim.id)).length, 6);
  await setPhoto(db, sam.id, jpeg);
  await vote(db, { email: 'sam@agilent.com', choice: kim.id });
  assert.match(await exportResults(db), /"1","'=Hero","Lee, Kim","kim@agilent.com","1"/);
  await removeGuest(db, sam.id);
  assert.equal((await getData(db)).totalVotes, 0);
  await clearVotes(db);
});
