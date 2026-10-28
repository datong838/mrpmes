import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { f, c, options } from './create_offline_route_fixture.mjs';
import { openLocalAuthorityGenesisRoute } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityGenesisRoute.js';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';

const here = dirname(fileURLToPath(import.meta.url)), sha = x => createHash('sha256').update(x).digest('hex');
const path = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityGenesisRoute.js');
const sourceBytes = readFileSync(path), sourceSHA256 = sha(sourceBytes);
const service = await openLocalAuthorityGenesisRoute(options(c)), cap = service.host.sessionCapability;
const prepared = service.host.prepare(cap), original = prepared.evaluations[0];
const invented = { ...original, id: randomUUID(), digest: sha('caller invented evaluation'),
  outputBytes: coreCanonical({ kind: original.kind, status: 'passed', errors: [], cases: [] }) };
let mutationRejected = false;
try { prepared.evaluations[0] = invented; } catch { mutationRejected = true; }
for (const owner of f.owners) {
  const statement = { ...prepared.challenge, principalId: owner.principalId, decision: 'approved' };
  await service.host.decide(cap, prepared.token, owner.principalId, f.signOwner(owner.principalId, statement));
}
const result = service.host.publish(cap, prepared.token);
const checks = [{ name: 'prepared evaluation list cannot replace private evidence', matched: mutationRejected },
  { name: 'published exact evaluation remains the actually evaluated original', matched: result.publication.evaluations[0].id === original.id }];
const output = { scope: 'prepared evidence array ownership only', sourceSHA256, checks, red: checks.some(x => !x.matched),
  originalEvaluationId: original.id, inventedEvaluationId: invented.id, publication: result.publication,
  localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false,
  completeCurrentIAMQualified: false };
const file = resolve(here, 'route-evaluation-immutability-' + randomUUID() + '.json');
writeFileSync(file, JSON.stringify(output, null, 2) + '\n', { flag: 'wx' });
const snapshot = resolve(here, 'route-source-' + sourceSHA256 + '.js.txt');
if (!existsSync(snapshot)) writeFileSync(snapshot, sourceBytes, { flag: 'wx' });
else if (sha(readFileSync(snapshot)) !== sourceSHA256) throw Error('existing source snapshot changed');
console.log(JSON.stringify({ red: output.red, outputPath: file }));
