import { createActualAuthorizationIssuerFixture } from './create_actual_authorization_issuer_fixture.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const code = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseAuthorizationIssuer.js');
const bytes = readFileSync(code), pin = createHash('sha256').update(bytes).digest('hex');
const normal = await createActualAuthorizationIssuerFixture();
const result = normal.issuer.client.issue(normal.owner, normal.capture.frame, normal.logical);
const changed = structuredClone(normal.logical), expectedSite = changed.originalBusiness.payload.site.id;
changed.originalBusiness.payload.site.id = expectedSite.toUpperCase();
let actual = null, error = null;
try { actual = normal.issuer.client.issue(normal.owner, normal.capture.frame, changed); } catch (e) { error = e.message; }
const output = resolve(here, 'authorization-uuid-case-' + randomUUID() + '.json');
writeFileSync(output, JSON.stringify({ sourceSHA256: pin, expected: 'same UUID value remains eligible under UUID format',
  actualLowercase: result, lowercaseSite: expectedSite, uppercaseSite: changed.originalBusiness.payload.site.id,
  actualUppercase: actual, error, red: actual?.status !== 'issued', originalCount: normal.issuer.host.inspect().originalCount }, null, 2) + '\n', { flag: 'wx' });
const snapshot = resolve(here, 'authorization-uuid-case-source-' + pin + '.txt');
try { writeFileSync(snapshot, bytes, { flag: 'wx' }); } catch (e) { if (e.code !== 'EEXIST') throw e; }
console.log(JSON.stringify({ red: actual?.status !== 'issued', error, output }));
