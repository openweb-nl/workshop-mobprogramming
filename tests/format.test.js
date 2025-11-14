import test from 'node:test';
import assert from 'node:assert/strict';

import { toDisplayDateTime, displayDateRange } from '../src/lib/format.ts';

test('toDisplayDateTime returns empty string for invalid or empty input', () => {
  assert.equal(toDisplayDateTime(), '');
  assert.equal(toDisplayDateTime(''), '');
  assert.equal(toDisplayDateTime('not-a-date'), '');
});

test('toDisplayDateTime returns a non-empty localized string for valid ISO', () => {
  const out = toDisplayDateTime('2025-12-24T12:34:56Z');
  assert.equal(typeof out, 'string');
  assert.ok(out.length > 0);
});

test('displayDateRange formats start and end, or a single side when missing', () => {
  const one = displayDateRange('2025-12-24T12:34:56Z');
  assert.ok(one.length > 0);

  const both = displayDateRange('2025-12-24T12:34:56Z', '2025-12-24T14:00:00Z');
  assert.ok(both.includes('–'));

  const none = displayDateRange();
  assert.equal(none, '');
});
