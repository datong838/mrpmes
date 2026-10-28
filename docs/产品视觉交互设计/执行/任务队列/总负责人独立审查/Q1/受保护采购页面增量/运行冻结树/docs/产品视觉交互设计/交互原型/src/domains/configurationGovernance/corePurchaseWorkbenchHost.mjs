import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { randomBytes, randomUUID, timingSafeEqual, createHash } from 'node:crypto';
import { coreCopy, coreCanonical, parseCoreJson } from './corePurchaseCodec.js';
import { openLocalPurchaseFourEvidence, LOCAL_PURCHASE_FOUR_PROFILE, LOCAL_PURCHASE_FOUR_SCHEMAS } from './coreLocalPurchaseFourEvidence.js';

const hash = value => createHash('sha256').update(coreCanonical(value)).digest('hex');
const equal = (a, b) => coreCanonical(a) === coreCanonical(b);
const closed = (value, keys) => value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).sort().join('|') === [...keys].sort().join('|');
const fail = (message, status = 409) => { const e = Error(message); e.httpStatus = status; throw e; };
const clone = coreCopy;
const safeEqual = (a, b) => typeof a === 'string' && typeof b === 'string' && Buffer.byteLength(a) === Buffer.byteLength(b) && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Dedicated synthetic local preview, not a formal MES backend. All root signing
// closures, actual service instances and opaque caps stay in this Node host.
// The browser receives only the current session's authorized B/L/T/original R.
export async function startPurchaseWorkbenchHost({ bootstrap, htmlPath, port = 8796 }) {
  const p = await bootstrap(), instanceId = randomUUID(), sessions = new Map(); let chain = Promise.resolve();
  const cookieName = 'm5_workbench_' + instanceId.replaceAll('-', '');
  const loadedPins = Object.fromEntries(Object.entries(p.sourceFiles).map(([name, path]) => [name, createHash('sha256').update(readFileSync(path)).digest('hex')]));
  const sourceStable = () => Object.entries(p.sourceFiles).every(([name, path]) => createHash('sha256').update(readFileSync(path)).digest('hex') === loadedPins[name]);
  const permissions = (s, sourceAvailable = true) => ({ canRead: s.access.canRead && sourceAvailable, canWrite: s.access.canWrite && sourceAvailable && sourceStable() });
  const opId = (action, key) => JSON.stringify([action, key]);
  function newSession(res) {
    const token = randomBytes(32).toString('hex'), csrf = randomBytes(32).toString('hex');
    const s = { csrf, owner: p.writer.host.openOwner(p.context.actorId), authOwner: p.issuer.host.openOwner(p.context.actorId),
      access: { canRead: true, canWrite: true }, ops: new Map() };
    sessions.set(token, s); res.setHeader('Set-Cookie', cookieName + '=' + token + '; HttpOnly; SameSite=Strict; Path=/'); return s;
  }
  function getSession(req, res, create) {
    const cookie = (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith(cookieName + '='));
    const s = cookie && sessions.get(cookie.slice(cookieName.length + 1));
    return s || (create ? newSession(res) : null);
  }
  function proof(s, logical) {
    const captured = p.common.reader.collect(p.common.host.collectorCapability, { ...p.sourceParameters, entry: logical.identity }, p.context);
    const authorization = p.issuer.client.issue(s.authOwner, captured.frame, logical);
    return { captured, authorization, read: { commonFrameService: p.common, commonFrame: captured.frame, authorizationIssuer: p.issuer,
      authorizationOwner: s.authOwner, authorizationOriginal: authorization.original } };
  }
  function probeSource(s) {
    if (!s.access.canRead) return false;
    try {
      if (!s.viewProbe) {
        const command = p.registration.commands.find(c => c.action === 'create');
        const logical = { authorRevision: 'Q1-PURCHASE-AUTHOR.local.1', action: 'create', identity: command.identity,
          idempotencyKey: 'VIEW-' + randomUUID(), originalBusiness: p.template };
        s.viewProbe = proof(s, logical).authorization.original;
      }
      return p.issuer.client.readCurrent(s.authOwner, s.viewProbe).status === 'available';
    } catch { return false; }
  }
  function present(s, op, delivery = 'original') {
    if (!s.access.canRead) fail('READ_UNAVAILABLE', 403);
    const current = proof(s, op.logical);
    const result = p.writer.reader.readOriginal(s.owner, op.logical.identity.command, op.logical.idempotencyKey, current.read);
    const original = JSON.parse(result.originalResponseBytes), B = clone(op.logical.originalBusiness), T = clone(B.payload);
    if (op.logical.action === 'revise') { delete T.draft; delete T.contentDigest; }
    return { outcome: 'available', delivery, action: op.logical.action, key: op.logical.idempotencyKey,
      instanceId, B, L: clone(op.logical), T, R: original, originalRBytes: result.originalResponseBytes,
      originalRDigest: result.originalResponseDigest, permissions: permissions(s) };
  }
  async function operate(s, input) {
    if (!closed(input, ['instanceId', 'action', 'key', 'business', 'delivery'])) fail('INVALID_REQUEST', 400);
    if (input.instanceId !== instanceId) fail('INSTANCE_CHANGED');
    if (!['create', 'revise'].includes(input.action) || !['normal', 'unknown'].includes(input.delivery)) fail('INVALID_REQUEST', 400);
    const command = p.registration.commands.find(c => c.action === input.action);
    const logical = clone({ authorRevision: 'Q1-PURCHASE-AUTHOR.local.1', action: input.action, identity: command.identity,
      idempotencyKey: input.key, originalBusiness: input.business });
    const key = opId(input.action, input.key), previous = s.ops.get(key);
    if (previous) {
      if (!equal(previous.logical, logical)) fail('ORIGINAL_KEY_PAYLOAD_CONFLICT');
      if (['committed', 'unknown'].includes(previous.phase)) return present(s, previous, 'recovered');
    }
    if (!permissions(s).canWrite) fail('WRITE_UNAVAILABLE', 403);
    const op = previous || { logical, phase: 'preparing' }; s.ops.set(key, op);
    if (op.producer) { op.archivedProducers ||= []; op.archivedProducers.push(op.producer); op.producer.host.close(); }
    try {
      const current = proof(s, logical);
      const resolved = p.references.reader.resolve(p.references.host.collectorCapability, current.captured.frame, logical);
      const prepared = p.writer.reader.prepare(s.owner, { commonFrame: current.captured.frame, referenceFrame: resolved.frame,
        authorizationOwner: s.authOwner, authorizationOriginal: current.authorization.original, logicalRequest: logical });
      const configuration = { namespace: 'LOCAL-PURCHASE-FOUR-EVIDENCE.1', namespaceId: randomUUID(), tenantId: prepared.observation.tenantId,
        writerNamespaceId: prepared.observation.namespaceId, implementationSHA256: p.fourImplementationSHA256,
        profileDigest: hash(LOCAL_PURCHASE_FOUR_PROFILE), schemaDigests: Object.fromEntries(Object.entries(LOCAL_PURCHASE_FOUR_SCHEMAS).map(([code, schema]) => [code, hash(schema)])),
        localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
      const producer = await openLocalPurchaseFourEvidence({ signedConfiguration: p.signConfiguration(configuration), trustedRootPublicKeySpkiBase64: p.publicRoot,
        expectedImplementationSHA256: p.fourImplementationSHA256, writePlanService: p.writer, writePlanToken: prepared.token });
      op.prepared = prepared.token; op.producer = producer;
      const issued = producer.client.captureAndIssue();
      if (issued.status !== 'issued') fail('MATERIALS_UNAVAILABLE');
      if (input.delivery === 'unknown') p.writer.host.loseNextDelivery(p.writer.host.managementCapability);
      const committed = p.writer.reader.commit(s.owner, prepared.token, producer, issued.evidence);
      op.phase = committed.status === 'unknown' ? 'unknown' : 'committed';
      if (committed.status === 'unknown') return { outcome: 'unknown', instanceId, action: logical.action, key: logical.idempotencyKey, permissions: permissions(s) };
      return present(s, op);
    } catch (e) { if (!['committed', 'unknown'].includes(op.phase)) op.phase = 'not_committed'; throw e; }
  }
  const server = createServer(async (req, res) => {
    let requestPath = null, operationDispatched = false;
    res.on('error', () => {}); // A disconnected delivery does not undo an actual committed operation.
    res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'");
    const expectedHost = '127.0.0.1:' + server.address().port, origin = 'http://' + expectedHost;
    function send(status, value) { if (res.destroyed || res.writableEnded) return; if (res.headersSent) { res.destroy(); return; }
      res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(value)); }
    try {
      if (req.headers.host !== expectedHost) fail('INVALID_LOCAL_HOST', 403);
      const path = new URL(req.url, origin).pathname;
      requestPath = path;
      if (req.method === 'GET' && path === '/') { res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(readFileSync(htmlPath)); return; }
      const s = getSession(req, res, req.method === 'GET' && path === '/api/status');
      if (!s) fail('ORIGINAL_SESSION_UNAVAILABLE', 401);
      if (req.method === 'GET' && path === '/api/status') {
        const available = probeSource(s);
        send(200, { instanceId, csrf: s.csrf, permissions: permissions(s, available), runtimeStable: sourceStable(), actorLabel: p.actorLabel, siteLabel: p.siteLabel,
          template: available ? p.template : null, priceUomId: available ? p.priceUomId : null,
          operations: [...s.ops.values()].map(op => ({ action: op.logical.action, key: op.logical.idempotencyKey, phase: op.phase })) }); return;
      }
      if (req.method !== 'POST') fail('NOT_FOUND', 404);
      if (req.headers.origin !== origin || !safeEqual(req.headers['x-m5-csrf'], s.csrf) || !(req.headers['content-type'] || '').startsWith('application/json')) fail('INVALID_SESSION_REQUEST', 403);
      const chunks = []; let size = 0; for await (const chunk of req) { size += chunk.length; if (size > 2097152) fail('REQUEST_TOO_LARGE', 413); chunks.push(chunk); }
      const input = parseCoreJson(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks))); if (input.instanceId !== instanceId) fail('INSTANCE_CHANGED');
      if (path === '/api/access') {
        if (!closed(input, ['instanceId', 'mode']) || !['withdraw_read', 'read_only', 'editable'].includes(input.mode)) fail('INVALID_REQUEST', 400);
        const access = { canRead: input.mode !== 'withdraw_read', canWrite: input.mode === 'editable' };
        p.writer.host.setOwnerPermissions(p.writer.host.managementCapability, s.owner, access); s.access = access;
        send(200, { outcome: 'access_changed', permissions: permissions(s), instanceId }); return;
      }
      const run = async () => {
        if (path === '/api/operate') { operationDispatched = true; return operate(s, input); }
        if (path === '/api/recover') {
          if (!closed(input, ['instanceId', 'action', 'key'])) fail('INVALID_REQUEST', 400);
          const op = s.ops.get(opId(input.action, input.key)); if (!op) fail('ORIGINAL_RESULT_UNAVAILABLE');
          if (op.phase === 'not_committed') {
            // Unvalidated caller input has no receipt or sourced business state.
            // Check the actual current session/source read, without asking the
            // malformed request to pass write authorization a second time.
            if (!probeSource(s) || !s.access.canRead) fail('READ_UNAVAILABLE', 403);
            return { outcome: 'not_committed', instanceId, action: op.logical.action, key: op.logical.idempotencyKey,
              B: clone(op.logical.originalBusiness), L: clone(op.logical), permissions: permissions(s) };
          }
          if (!['committed', 'unknown'].includes(op.phase)) fail('ORIGINAL_RESULT_UNAVAILABLE');
          const result = present(s, op, 'recovered'); op.phase = 'committed'; return result;
        }
        fail('NOT_FOUND', 404);
      };
      const work = chain.then(run); chain = work.catch(() => {}); send(200, await work);
    } catch (e) {
      const known = ['READ_UNAVAILABLE', 'WRITE_UNAVAILABLE', 'INSTANCE_CHANGED', 'ORIGINAL_SESSION_UNAVAILABLE', 'ORIGINAL_KEY_PAYLOAD_CONFLICT',
        'ORIGINAL_RESULT_UNAVAILABLE', 'INVALID_SESSION_REQUEST', 'REQUEST_TOO_LARGE', 'INVALID_REQUEST'];
      send(e.httpStatus || 409, { outcome: 'unavailable', code: known.includes(e.message) ? e.message : 'SOURCE_OR_PRECONDITION_UNAVAILABLE',
        instanceId, requestAdmission: requestPath === '/api/operate' && !operationDispatched ? 'rejected_before_operation' : 'not_asserted',
        message: e.message.includes('CAS') ? '草稿版本已变化，请打开当前版本后再修改。' : '当前权限、来源或原请求前置条件不可用。保留原键，恢复后再核对原结果。' });
    }
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', resolve); });
  return { url: 'http://127.0.0.1:' + server.address().port, instanceId, close: () => new Promise(resolve => server.close(resolve)),
    audit: () => ({ instanceId, loadedPins, sessionCount: sessions.size, writer: p.writer.host.inspect() }) };
}
