import test from 'node:test';
import assert from 'node:assert/strict';
import { toDirectImageUrl as f } from '../lib/media.ts';

test('share links become direct image links', () => {
  assert.equal(f('https://www.dropbox.com/scl/fi/abc/me.jpg?rlkey=k&dl=0'), 'https://www.dropbox.com/scl/fi/abc/me.jpg?rlkey=k&raw=1');
  assert.equal(f('https://drive.google.com/file/d/AB_c-1/view?usp=sharing'), 'https://lh3.googleusercontent.com/d/AB_c-1');
  assert.equal(f('https://drive.google.com/open?id=XYZ'), 'https://lh3.googleusercontent.com/d/XYZ');
});

test('unusable values give the placeholder', () => {
  for (const v of ['', 'me.jpg', 'javascript:alert(1)', 'https://www.dropbox.com/scl/fo/a/b?dl=0', 'https://www.dropbox.com/request/x']) {
    assert.equal(f(v), null, v);
  }
});
