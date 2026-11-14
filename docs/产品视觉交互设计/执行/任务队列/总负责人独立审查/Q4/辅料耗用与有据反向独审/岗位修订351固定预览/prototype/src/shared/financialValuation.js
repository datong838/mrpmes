// Exact local inspection of selected model161 allocation_valuation_snapshot numerics.
// This does not issue a valuation, policy, approval, receipt, or a physical row.
const SCALE = 10000n;
export function numeric20_4(value) {
  if (typeof value !== 'string' || !/^-?\d+(?:\.\d{1,4})?$/.test(value)) throw Error('NUMERIC_20_4_STRING_REQUIRED');
  const negative = value.startsWith('-');
  const [whole, fraction = ''] = (negative ? value.slice(1) : value).split('.');
  if (whole.replace(/^0+/, '').length > 16) throw Error('NUMERIC_20_4_RANGE');
  const amount = BigInt(whole) * SCALE + BigInt(fraction.padEnd(4, '0'));
  return negative ? -amount : amount;
}
export function format20_4(value) {
  if (typeof value !== 'bigint') throw Error('SCALED_BIGINT_REQUIRED');
  const sign = value < 0n ? '-' : '';
  const absolute = value < 0n ? -value : value;
  return `${sign}${absolute / SCALE}.${String(absolute % SCALE).padStart(4, '0')}`;
}
export function allocationValuationFromWire(value) {
  return {
    payment_carrying_base: value?.paymentCarryingBase,
    debt_carrying_base: value?.debtCarryingBase,
    fx_difference_base: value?.fxDifferenceBase,
  };
}
export function inspectAllocationValuation(row) {
  const issues = [], parsed = {};
  for (const field of ['payment_carrying_base', 'debt_carrying_base', 'fx_difference_base']) {
    try { parsed[field] = numeric20_4(row?.[field]); }
    catch (error) { issues.push({code: error.message, field}); }
  }
  for (const field of ['payment_carrying_base', 'debt_carrying_base']) {
    if (parsed[field] !== undefined && parsed[field] < 0n) issues.push({code: 'NONNEGATIVE_CARRYING_BASE', field});
  }
  if (Object.keys(parsed).length === 3) {
    const expected = parsed.payment_carrying_base - parsed.debt_carrying_base;
    if (expected !== parsed.fx_difference_base) issues.push({
      code: 'SIGNED_FX_EQUATION',
      expression: 'payment_carrying_base-debt_carrying_base=fx_difference_base',
      expected: format20_4(expected), actual: row.fx_difference_base,
    });
  }
  return {valid: issues.length === 0, issues, scope: 'three numeric columns and four selected CHECKs only; not FK/source/producer acceptance'};
}
const axes = ['documentAmount', 'paymentAmount', 'paymentCarryingBase', 'debtCarryingBase', 'fxDifferenceBase'];
export function inspectOriginalRecovery(original, recoveries) {
  if (!Array.isArray(recoveries)) throw Error('RECOVERY_LIST_REQUIRED');
  const issues = [], remaining = {};
  const valueOf = (row, field, position) => {
    try { return numeric20_4(row?.[field]); }
    catch (error) { issues.push({code: error.message, field, position}); return null; }
  };
  const valuation = inspectAllocationValuation(allocationValuationFromWire(original));
  issues.push(...valuation.issues.map(issue => ({...issue, position: 'original'})));
  recoveries.forEach((row, index) => {
    issues.push(...inspectAllocationValuation(allocationValuationFromWire(row)).issues.map(issue => ({...issue, position: index})));
  });
  for (const field of axes) {
    const initial = valueOf(original, field, 'original');
    const parts = recoveries.map((row, index) => valueOf(row, field, index));
    if (initial === null || parts.some(value => value === null)) continue;
    if (field !== 'fxDifferenceBase' && (initial < 0n || parts.some(value => value < 0n))) issues.push({code: 'NEGATIVE_RECOVERY_AXIS', field});
    const residual = initial - parts.reduce((sum, value) => sum + value, 0n);
    remaining[field] = format20_4(residual);
    if (field !== 'fxDifferenceBase' && residual < 0n) issues.push({code: 'RECOVERY_EXCEEDS_ORIGINAL', field});
  }
  return {valid: issues.length === 0, issues, remaining, scope: 'exact original five-axis residual only; no policy rounding, refunds, source authority, or payment budget effects'};
}
