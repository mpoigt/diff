'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { computeDiff, toUnifiedText } = require('../src/utils/diffEngine');

test('trailing spaces on the third line leave it aligned and unchanged', () => {
  const before = 'old first\nold second\nshared\n\nlast';
  const after = 'new first\nnew second\nshared     \n\nlast';
  const { changes, stats } = computeDiff(before, after);

  assert.deepEqual(changes.find(({ oldLine }) => oldLine === 3), {
    type: 'equal', oldLine: 3, newLine: 3, content: 'shared',
  });
  assert.equal(stats.added, 2);
  assert.equal(stats.removed, 2);
  assert.equal(stats.unchanged, 3);
  assert.equal(stats.similarity, 60);
});

test('tabs at end of line are ignored while indentation and internal whitespace matter', () => {
  assert.equal(computeDiff('data\t\r\nend', 'data\nend').stats.identical, true);
  assert.equal(computeDiff('  data', 'data').stats.identical, false);
  assert.equal(computeDiff('a  b', 'a b').stats.identical, false);
});

test('the exact comparison can still export changes consisting only of whitespace', () => {
  const { changes } = computeDiff('data', 'data\t', { ignoreTrailingWhitespace: false });
  const patch = toUnifiedText({ fileA: { name: 'before' }, fileB: { name: 'after' }, changes });
  assert.equal(patch, '--- before\n+++ after\n-data\n+data\t');
});

test('comparison presets can ignore case without changing the displayed source text', () => {
  const { changes, stats } = computeDiff('Hello', 'hello', { ignoreCase: true });
  assert.deepEqual(changes, [{ type: 'equal', oldLine: 1, newLine: 1, content: 'Hello' }]);
  assert.equal(stats.identical, true);
});

test('comparison presets can ignore internal whitespace', () => {
  const { changes, stats } = computeDiff('a b\tc', 'abc', { ignoreWhitespace: true });
  assert.equal(changes.length, 1);
  assert.equal(changes[0].type, 'equal');
  assert.equal(changes[0].content, 'a b\tc');
  assert.equal(stats.identical, true);
});

test('comparison presets can ignore blank lines while preserving source line numbers', () => {
  const { changes, stats } = computeDiff('first\n\nlast', 'first\nlast', { ignoreEmptyLines: true });
  assert.deepEqual(changes.map((line) => [line.type, line.oldLine, line.newLine]), [
    ['equal', 1, 1],
    ['equal', 3, 2],
  ]);
  assert.equal(stats.identical, true);
});
