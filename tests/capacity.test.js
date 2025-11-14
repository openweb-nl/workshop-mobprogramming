import test from 'node:test';
import assert from 'node:assert/strict';

import { totalSubscribed, canApplyChange, idempotentUpdateQuantity } from '../src/lib/api/utils/capacity.js';

test('totalSubscribed sums quantities safely', () => {
  assert.equal(totalSubscribed([]), 0);
  assert.equal(totalSubscribed([{ quantity: 1 }, { quantity: 2 }]), 3);
  assert.equal(totalSubscribed([{ quantity: '3' }, { quantity: 2 }]), 5);
});

test('canApplyChange enforces capacity for new subscriptions', () => {
  const capacity = 10;
  const current = 6;
  assert.equal(canApplyChange(capacity, current, 3), true, '6 + 3 <= 10 fits');
  assert.equal(canApplyChange(capacity, current, 5), false, '6 + 5 > 10 exceeds');
});

test('canApplyChange supports idempotent update (replace existing qty)', () => {
  const capacity = 10;
  const current = 8; // existing totals
  const replaceQty = 3; // user already has 3
  const addQty = 5; // new request adds 5 for same user -> total becomes 8 - 3 + 5 = 10
  assert.equal(canApplyChange(capacity, current, addQty, replaceQty), true);
  const addTooMuch = 6; // 8 - 3 + 6 = 11 > 10
  assert.equal(canApplyChange(capacity, current, addTooMuch, replaceQty), false);
});

test('idempotentUpdateQuantity merges existing + new', () => {
  assert.equal(idempotentUpdateQuantity(2, 3), 5);
  assert.equal(idempotentUpdateQuantity('4', 1), 5);
  assert.equal(idempotentUpdateQuantity(0, 0), 0);
});
