'use strict';

const DIFF_ALGORITHM_VERSION = 3;

const DEFAULT_COMPARISON_OPTIONS = Object.freeze({
  ignoreTrailingWhitespace: true,
  ignoreCase: false,
  ignoreWhitespace: false,
  ignoreEmptyLines: false,
  contextLines: 3,
});

function splitLines(text) {
  if (text === '') return [];
  return text.replace(/\r\n/g, '\n').split('\n');
}

function buildLcsMatrix(a, b) {
  const lcs = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));

  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) {
      lcs[i][j] = a[i] === b[j]
        ? lcs[i + 1][j + 1] + 1
        : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }

  return lcs;
}

/**
 * @param {string} oldText исходный текст (файл A)
 * @param {string} newText изменённый текст (файл B)
 * @param {{ignoreTrailingWhitespace?: boolean}} options
 * @returns {{changes: Array, stats: Object}}
 */
function computeDiff(oldText, newText, options = {}) {
  const settings = { ...DEFAULT_COMPARISON_OPTIONS, ...options };
  const sourceA = splitLines(oldText);
  const sourceB = splitLines(newText);
  const normalize = (line) => {
    let value = line;
    if (settings.ignoreTrailingWhitespace) value = value.replace(/[ \t]+$/, '');
    if (settings.ignoreWhitespace) value = value.replace(/\s+/g, '');
    if (settings.ignoreCase) value = value.toLocaleLowerCase('ru-RU');
    return value;
  };
  const rows = (lines) => lines
    .map((content, index) => ({ content, line: index + 1, key: normalize(content) }))
    .filter((row) => !settings.ignoreEmptyLines || row.content.trim() !== '');
  const a = rows(sourceA);
  const b = rows(sourceB);
  const left = a.map((row) => row.key);
  const right = b.map((row) => row.key);
  const lcs = buildLcsMatrix(left, right);

  const changes = [];
  let i = 0;
  let j = 0;

  while (i < a.length && j < b.length) {
    if (left[i] === right[j]) {
      changes.push({ type: 'equal', oldLine: a[i].line, newLine: b[j].line, content: a[i].content });
      i += 1;
      j += 1;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      changes.push({ type: 'removed', oldLine: a[i].line, newLine: null, content: a[i].content });
      i += 1;
    } else {
      changes.push({ type: 'added', oldLine: null, newLine: b[j].line, content: b[j].content });
      j += 1;
    }
  }

  while (i < a.length) {
    changes.push({ type: 'removed', oldLine: a[i].line, newLine: null, content: a[i].content });
    i += 1;
  }

  while (j < b.length) {
    changes.push({ type: 'added', oldLine: null, newLine: b[j].line, content: b[j].content });
    j += 1;
  }

  const stats = {
    added: changes.filter((c) => c.type === 'added').length,
    removed: changes.filter((c) => c.type === 'removed').length,
    unchanged: changes.filter((c) => c.type === 'equal').length,
    linesOld: a.length,
    linesNew: b.length,
  };
  stats.identical = stats.added === 0 && stats.removed === 0;
  stats.similarity = stats.linesOld === 0 && stats.linesNew === 0
    ? 100
    : Math.round((2 * stats.unchanged * 100) / (stats.linesOld + stats.linesNew));

  return { changes, stats };
}

function computeStoredDiff(oldText, newText, options = {}) {
  const comparisonOptions = { ...DEFAULT_COMPARISON_OPTIONS, ...options };
  const { changes, stats } = computeDiff(oldText, newText, comparisonOptions);
  return {
    changes,
    stats: { ...stats, algorithmVersion: DIFF_ALGORITHM_VERSION },
    comparisonOptions,
  };
}

/**
 * Текстовое представление diff в стиле unified (для GET /diffs/:id/patch).
 */
function toUnifiedText(diff) {
  const header = [
    `--- ${diff.fileA.name}`,
    `+++ ${diff.fileB.name}`,
  ];

  const body = diff.changes.map((change) => {
    if (change.type === 'added') return `+${change.content}`;
    if (change.type === 'removed') return `-${change.content}`;
    return ` ${change.content}`;
  });

  return header.concat(body).join('\n');
}

module.exports = {
  computeDiff,
  computeStoredDiff,
  DIFF_ALGORITHM_VERSION,
  DEFAULT_COMPARISON_OPTIONS,
  toUnifiedText,
  splitLines,
};
