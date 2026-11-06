import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { coreCanonical } from './corePurchaseCodec.js';

const here = dirname(fileURLToPath(import.meta.url)); let root = here;
while (!existsSync(resolve(root, 'HANDOFF.md'))) { const parent = dirname(root); if (parent === root) throw Error('root missing'); root = parent; }
const modelPath = resolve(root, 'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json');
const decisionPath = resolve(root, 'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q1本地权源bootstrap定位/根LOCAL权源起源配置采用与执行门.md');
const sha = b => createHash('sha256').update(b).digest('hex'), raw = readFileSync(modelPath);
if (sha(raw) !== '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63') throw Error('selected model changed');
const model = JSON.parse(raw), names = ['platform_tenant', 'tenant', 'site', 'department', 'position', 'employee', 'user_account', 'legal_entity'];
const contracts = ['bootstrap.request', 'bootstrap.owner.proof', 'bootstrap.plan', 'bootstrap.response', 'bootstrap.original.request', 'bootstrap.original.response'];
const sourcePins = { [relative(root, modelPath)]: sha(raw), [relative(root, decisionPath)]: sha(readFileSync(decisionPath)) };
const schemaPins = {};
for (const code of contracts) { const path = resolve(root, `docs/system/新MES系统设计/全波次设计附件/U21完整契约/auth416/contracts/${code}.schema.json`);
  const bytes = readFileSync(path), schema = JSON.parse(bytes); sourcePins[relative(root, path)] = sha(bytes);
  schemaPins[schema.$id] = { path: relative(root, path), fileSHA256: sha(bytes) }; }
const tables = Object.fromEntries(names.map(name => { const index = model.tables.findIndex(t => t.name === name);
  if (index < 0) throw Error('actual identity table missing'); return [name, { pointer: `/tables/${index}`, definition: model.tables[index] }]; }));
const catalog = { profile: 'LOCAL-AUTHORITY-INCEPTION-PROCUREMENT.1', stage: 'identity_setup_only',
  sourcePins, schemaPins, tables, tableOrder: names,
  allowedPurchaseAuthorCommands: [
    { command: 'purchase.request.createDraft', unit: 'UNIT515-f431da9ad1840f6387e1d3bb', av: 'AV458-049e95d0a3755c9f0069' },
    { command: 'purchase.request.reviseDraft', unit: 'UNIT515-8b90c72aaf382a7fb7512235', av: 'AV458-c02a25b13c904d7efc97' },
  ], businessPrivilegeCreatedByIdentitySetup: false };
const text = JSON.stringify(catalog, null, 2) + '\n', path = resolve(here, 'coreLocalAuthorityIdentityCatalog.json');
if (process.argv.includes('--check')) { if (readFileSync(path, 'utf8') !== text) throw Error('identity catalog drift'); }
else writeFileSync(path, text);
console.log(JSON.stringify({ tables: names.length, bootstrapSchemaPins: contracts.length,
  canonicalSHA256: sha(coreCanonical(catalog)), fileSHA256: sha(text) }));
