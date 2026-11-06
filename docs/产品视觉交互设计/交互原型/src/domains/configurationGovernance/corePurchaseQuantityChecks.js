import { inspectPurchaseBusiness } from './corePurchaseBody.js';
import { coreCopy } from './corePurchaseCodec.js';
import { decodeCorePurchaseSourceRow } from './corePurchaseSourceRows.js';

// One partial checker, deliberately unable to issue a report. Currency, price
// basis, IAM and complete predicate authority still need independent originals.
const amount = value => {
  if (typeof value !== 'string' || !/^(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?$/.test(value)) throw Error('exact_decimal_required');
  const [i, f = ''] = value.split('.'); return BigInt(i) * 1000000n + BigInt(f.padEnd(6, '0'));
};
const sameId = (a, b) => typeof a === 'string' && typeof b === 'string' && a.toLowerCase() === b.toLowerCase();

export function inspectPurchaseQuantitySources(action, business, source) {
  const body = inspectPurchaseBusiness(action, business), issues = [], missing = new Set();
  const add = (severity, reasonCode, lineKey) => issues.push({ severity, reasonCode, ...(lineKey === undefined ? {} : { sourceLineKey: lineKey }) });
  const finish = () => ({ checkCode: 'quantity_uom_currency', outcome: missing.size ? 'incomplete' : issues.some(i => i.severity === 'blocking') ? 'failed' : 'passed',
    issues, missingReasons: [...missing], sourcePredicatesComplete: false, authorSourcesComplete: false, reportAuthorized: false,
    scope: '475正文+实际item/uom行的有限量值检查；缺独立币种/完整换算政策等仍incomplete，不授报告' });
  // Mandatory independent source is deliberately not substituted with a CNY
  // regex or legal_entity.functional_currency in this partial implementation.
  missing.add('currency_enablement_and_current_policy_source_not_bound');
  if (!body.originalBusinessShapePassed || !body.candidateDraftProjection) { add('blocking', 'valid_author_business_body_required'); return finish(); }
  for (const issue of body.candidateDraftProjection.representationIssues) add('blocking', issue.code);
  let fixed;
  try { fixed = coreCopy(source); } catch { missing.add('private_source_frame_not_json'); return finish(); }
  if (!fixed || Object.keys(fixed).sort().join(',') !== 'rows,tenantId' || typeof fixed.tenantId !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(fixed.tenantId) || !Array.isArray(fixed.rows) || fixed.rows.length > 4000) { missing.add('closed_private_source_frame_required'); return finish(); }
  const rows = { item: [], uom: [], item_uom_conversion: [] };
  for (const envelope of fixed.rows) {
    const decoded = decodeCorePurchaseSourceRow(envelope);
    if (!decoded.decoded || !Object.hasOwn(rows, envelope.table)) { missing.add('raw_item_uom_source_decode_or_table_failed'); continue; }
    if (!sameId(decoded.row.tenant_id, fixed.tenantId)) { missing.add('source_row_tenant_mismatch'); continue; }
    if (rows[envelope.table].some(row => sameId(row.id, decoded.row.id))) { missing.add('duplicate_source_identity'); continue; }
    rows[envelope.table].push(decoded.row);
  }
  const T = body.candidateDraftProjection.T;
  const get = (table, id, reason) => { const candidates = rows[table].filter(row => sameId(row.id, id)); if (candidates.length !== 1) { missing.add(reason); return null; } return candidates[0]; };
  for (const line of T.lines) {
    const key = line.clientLineKey, item = get('item', line.item.id, 'referenced_item_not_captured');
    const quantityUom = get('uom', line.quantity.uomId, 'quantity_uom_not_captured');
    const quantity = amount(line.quantity.value);
    if (quantity <= 0n) add('blocking', 'quantity_must_be_positive', key);
    if (item) {
      if (item.row_version !== line.item.expectedVersion) missing.add('item_reference_version_changed');
      if (item.status !== 'active') add('blocking', 'item_not_active', key);
      const primary = get('uom', item.primary_uom_id, 'item_primary_uom_not_captured');
      if (quantityUom && primary && !sameId(quantityUom.id, primary.id)) {
        // Presence of a conversion factor does not prove its applicability,
        // date boundary, evidence/basis, policy or permitted rounding.
        missing.add('nonprimary_quantity_conversion_policy_and_complete_predicate_required');
      }
    }
    if (quantityUom) {
      if (!Number.isInteger(quantityUom.scale_digits) || quantityUom.scale_digits < 0 || quantityUom.scale_digits > 6) missing.add('uom_scale_semantics_outside_local_exact_profile');
      else if (quantity % (10n ** BigInt(6 - quantityUom.scale_digits)) !== 0n) add('blocking', 'quantity_exceeds_uom_scale', key);
    }
    if (line.requestedPriceUomId !== null) {
      const priceUom = get('uom', line.requestedPriceUomId, 'reference_price_uom_not_captured');
      if (priceUom && !sameId(priceUom.id, line.quantity.uomId)) missing.add('reference_price_quantity_unit_basis_not_bound');
    }
    if (Object.hasOwn(line, 'requestedUnitPrice') && amount(line.requestedUnitPrice) === 0n) missing.add('zero_reference_price_independent_basis_not_bound');
  }
  return finish();
}
