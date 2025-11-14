// Small JS utilities to mirror capacity/idempotency rules used in the mock adapter.
// Kept in JS so Node's built-in test runner can import without extra loaders.

/**
 * @param {Array<{quantity:number}>} subs
 */
export function totalSubscribed(subs) {
  return (subs || []).reduce((sum, s) => sum + (Number(s.quantity) || 0), 0);
}

/**
 * Determines if adding a new subscription with quantity `addQty` fits within capacity,
 * optionally replacing an existing quantity (idempotent update scenario).
 * @param {number} capacity
 * @param {number} currentTotal
 * @param {number} addQty
 * @param {number} [replaceQty=0]
 */
export function canApplyChange(capacity, currentTotal, addQty, replaceQty = 0) {
  const nextTotal = (Number(currentTotal) || 0) - (Number(replaceQty) || 0) + (Number(addQty) || 0);
  if (!Number.isFinite(capacity)) return true;
  return nextTotal <= capacity;
}

/**
 * Pure idempotent RSVP merge rule: existing quantity + new requested quantity.
 * @param {number} existingQty
 * @param {number} addQty
 */
export function idempotentUpdateQuantity(existingQty, addQty) {
  return (Number(existingQty) || 0) + (Number(addQty) || 0);
}
