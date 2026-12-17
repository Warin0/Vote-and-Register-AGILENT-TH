import test from 'node:test';
import assert from 'node:assert/strict';
import { findDatabaseUrl as f } from '../lib/database-url.ts';

test('finds the database address under plain or prefixed names', () => {
  assert.equal(f({ DATABASE_URL: 'postgres://a' }), 'postgres://a');
  assert.equal(f({ STORAGE_URL: 'postgresql://b' }), 'postgresql://b');
  assert.equal(f({ X_DATABASE_URL_UNPOOLED: 'postgres://direct', X_DATABASE_URL: 'postgres://pooled' }), 'postgres://pooled');
  assert.equal(f({ DATABASE_URL: '', VERCEL_URL: 'app.vercel.app' }), undefined);
});
