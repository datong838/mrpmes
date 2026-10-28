// Isolated shared-actor variant; original fixture remains read-only.
// Actual protected LOCAL write setup; four originals issued, no commit until caller.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createActualPurchaseFourFixture } from './create_actual_purchase_four_fixture.mjs';
import { coreCanonical } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/corePurchaseCodec.js";
import { auditPurchaseWriteState } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalPurchaseWriteCodec.js";
const here = dirname(fileURLToPath(import.meta.url)), src = "/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance";
const sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const names = ['coreLocalPurchaseWritePlan.js', 'coreLocalPurchaseFourEvidence.js', 'coreLocalPurchaseWriteCodec.js', 'coreLocalEvidenceStore.js'];
const pins = Object.fromEntries(names.map(n => [n, sha(readFileSync(resolve(src, n)))]));
export async function createActualPurchaseCommitFixture({actorFixture,coverageRealm=false}={}) { const x = await createActualPurchaseFourFixture({actorFixture,coverageRealm}), issued = x.producer.client.captureAndIssue(); assert.equal(issued.status, 'issued'); return { ...x, issued }; }
