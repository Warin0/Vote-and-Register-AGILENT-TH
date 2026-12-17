import test from 'node:test';
import assert from 'node:assert/strict';
import { createBackend, REG_HEADERS } from '../scripts/fake-apps-script.mjs';

const reg = (full, character, email, photo = '') => [new Date(), full, character, email, '', photo];
const base = () => createBackend({ registrations: [reg('Alice A', 'Zorro', 'alice@agilent.com'), reg('Bob B', 'Elvis', 'Bob@Agilent.com')] });

test('register, then vote once only', () => {
  const b = base();
  assert.equal(b.post({ action: 'register', fullName: 'Cat C', characterName: 'Yoda', email: ' Cat@AGILENT.com ' }).ok, true);
  assert.equal(b.post({ action: 'check', email: 'cat@agilent.com' }).hasVoted, false);
  assert.equal(b.post({ action: 'vote', email: 'CAT@agilent.com', choice: 'Elvis (Bob B)' }).ok, true);
  assert.equal(b.post({ action: 'vote', email: 'cat@agilent.com', choice: 'Zorro (Alice A)' }).code, 'duplicate');
  const data = b.get();
  assert.deepEqual([data.totalRegistered, data.totalVotes], [3, 1]);
  assert.deepEqual(data.candidates.map((c) => [c.characterName, c.score, c.rank]), [['Elvis', 1, 1], ['Yoda', 0, 2], ['Zorro', 0, 2]]);
});

test('rejects bad input', () => {
  const b = base();
  assert.equal(b.post({ action: 'vote', email: 'x@gmail.com', choice: 'Elvis (Bob B)' }).code, 'bad_email');
  assert.equal(b.post({ action: 'vote', email: 'x@agilent.com', choice: 'Elvis (Bob B)' }).code, 'not_registered');
  assert.equal(b.post({ action: 'vote', email: 'alice@agilent.com', choice: 'Nobody' }).code, 'bad_choice');
  assert.equal(b.post({ action: 'register', fullName: 'A', characterName: 'B', email: 'bob@agilent.com' }).code, 'duplicate');
  assert.equal(b.post({ action: 'vote', secret: 'wrong' }).code, 'unauthorized');
  assert.equal(b.get({}).code, 'unauthorized');
});

test('no emails leak and formulas are neutralised', () => {
  const b = base();
  b.post({ action: 'register', fullName: '=1+1', characterName: '@x', email: 'e@agilent.com' });
  assert.deepEqual(b.sheets['Form Responses 1'].at(-1).slice(1, 3), ["'=1+1", "'@x"]);
  assert.doesNotMatch(JSON.stringify(b.get()), /@agilent/i);
});

test('old form votes: first valid one counts, survives a resubmitted registration', () => {
  const b = createBackend({
    registrations: [reg('Alice A', 'Zorro', 'alice@agilent.com', 'p1'), reg('Bob B', 'Elvis', 'bob@agilent.com'), reg('Alice A', 'Batman', 'alice@agilent.com')],
    votes: [
      [new Date(), 'bob@agilent.com', 'zorro'],
      [new Date(), 'BOB@agilent.com', 'Elvis'],
      [new Date(), 'stranger@agilent.com', 'Elvis'],
    ],
  });
  const data = b.get();
  assert.equal(data.totalVotes, 1);
  assert.deepEqual(data.candidates[0], { id: 'Batman (Alice A)', characterName: 'Batman', fullName: 'Alice A', photoUrl: 'p1', score: 1, rank: 1 });
});

test('column order does not matter', () => {
  const headers = [REG_HEADERS[3], 'Department', REG_HEADERS[2], REG_HEADERS[1], REG_HEADERS[0], REG_HEADERS[5]];
  const b = createBackend({ regHeaders: headers, registrations: [['a@agilent.com', 'IT', 'Neo', 'Ann', new Date(), '']] });
  assert.equal(b.post({ action: 'register', fullName: 'Ben', characterName: 'Hulk', email: 'b@agilent.com' }).ok, true);
  assert.deepEqual(b.get().candidates.map((c) => c.id), ['Hulk (Ben)', 'Neo (Ann)']);
});
