import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { coreCanonical } from './corePurchaseCodec.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../../../..');
const relative = 'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/采购正文注册完整候选';
const dir = path.join(root, relative);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const manifestBytes = fs.readFileSync(path.join(dir, '最终交审SHA.json'));
const manifestSha = '3aa9126c990b73eb368f017a1643c984ab1c8cc5c42760e2d7fc9fdae06587e0';
if (sha(manifestBytes) !== manifestSha) throw Error('冻结候选入口已变，须独立新版审查');
for (const pin of JSON.parse(manifestBytes).files) if (sha(fs.readFileSync(path.join(dir, pin.file))) !== pin.sha256) throw Error('冻结候选文件已变：' + pin.file);
const registry = JSON.parse(fs.readFileSync(path.join(dir, 'candidate-registry.json'), 'utf8'));
const entries = {};
for (const name of ['body.local.schema.json', 'line.local.schema.json', 'logical-reference.local.schema.json', 'candidate-scope.local.schema.json', 'old-observation-frame.local.schema.json']) {
  const bytes = fs.readFileSync(path.join(dir, name)), schema = JSON.parse(bytes);
  const pin = registry.schemas.find(x => x.file === name);
  if (!pin || sha(bytes) !== pin.sourceFileSha256 || sha(coreCanonical(schema)) !== pin.schemaDigest || pin.actualSchemaId !== null) throw Error('Schema源/规范摘要或未发行状态不符');
  entries[name] = { pin: { path: relative + '/' + name, ...pin }, schema };
}
const rules = Object.fromEntries(entries['logical-reference.local.schema.json'].schema.allOf.map(rule => [rule.if.properties.role.const, { targetKind: rule.then.properties.targetKind.const, referenceMode: rule.then.properties.referenceMode.const }]));
const body = entries['body.local.schema.json'].pin, line = entries['line.local.schema.json'].pin;
const data = { scope: 'root-format-frozen local candidate; not runtime registration, issuer or source authority',
  authorRevision: registry.authorRevision, profile: registry.codecProfile, adopted: false, runtimeRegistered: false,
  manifestPin: { path: relative + '/最终交审SHA.json', sha256: manifestSha },
  schemaPins: { bodyCode: body.code, bodyDigest: body.schemaDigest, lineCode: line.code, lineDigest: line.schemaDigest }, referenceRules: rules, entries };
const text = JSON.stringify(data, null, 2) + '\n', target = path.join(here, 'corePurchaseAuthorCatalog.json');
if (process.argv.includes('--check')) { if (fs.readFileSync(target, 'utf8') !== text) throw Error('作者格式目录不同于冻结候选'); }
else fs.writeFileSync(target, text);
console.log(JSON.stringify({ mode: process.argv.includes('--check') ? 'check' : 'generate', schemas: 5, references: Object.keys(rules).length, adopted: false }));
