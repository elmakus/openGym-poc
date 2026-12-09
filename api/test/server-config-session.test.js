/* Public login flags remain available before authentication; retired integrations stay inert. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { boundPort } from './helpers.mjs';

const API = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SECRET = crypto.randomBytes(32).toString('hex');
const UID = 'u_cfg_1';

const mint = uid => {
  const payload = `${uid}:${Date.now() + 86400000}:0`;
  return payload + '.' + crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
};

async function startServer(t, env = {}, seed = () => {}) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-config-'));
  fs.writeFileSync(path.join(dataDir, 'secret'), SECRET, { mode: 0o600 });
  fs.writeFileSync(path.join(dataDir, 'db.json'), JSON.stringify({
    users: [{ id: UID, name: 'C', created: new Date().toISOString() }], creds: [], subs: [], invites: []
  }));
  // MEDIA_UPLOADS=0: the public media block has its own tests in server-media.test.js.
  seed(dataDir);
  const child = spawn(process.execPath, ['server.js'], {
    cwd: API, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PORT: '0', DATA_DIR: dataDir, ORIGIN: 'http://localhost:8080', RP_ID: 'localhost', INVITE_ONLY: '1', ALLOW_GUEST: '0', MEDIA_UPLOADS: '0', ...env }
  });
  t.after(() => { child.kill('SIGKILL'); fs.rmSync(dataDir, { recursive: true, force: true }); });
  let log = '';
  child.stdout.on('data', d => { log += d; });
  child.stderr.on('data', d => { log += d; });
  const port = await boundPort(child, () => log);
  return { api: `http://127.0.0.1:${port}`, dataDir };
}

test('GET /api/config: public login flags are the same for guests and signed-in clients', async t => {
  const h = await startServer(t);
  const config = headers => fetch(`${h.api}/api/config`, headers ? { headers } : undefined).then(r => r.json());
  const expected = { invite_only: true, allow_guest: false };
  assert.deepEqual(await config(), expected);
  assert.deepEqual(await config({ Cookie: `gymsid=${mint(UID)}` }), expected);
  assert.deepEqual(await config({ Authorization: `Bearer ${mint(UID)}` }), expected);
  assert.deepEqual(await config({ Cookie: 'gymsid=u_cfg_1:99999999999999:0.notarealmac' }), expected);
  assert.equal(fs.existsSync(path.join(h.dataDir, 'coach.json')), false);
});

test('a restored Coach config remains inert and private', async t => {
  const legacy = JSON.stringify({ enabled: true, provider: 'fixture' });
  const h = await startServer(t, { COACH_DISABLED: '0' }, dir => {
    fs.writeFileSync(path.join(dir, 'coach.json'), legacy, { mode: 0o644 });
  });
  const headers = { Cookie: `gymsid=${mint(UID)}` };
  assert.deepEqual(await fetch(h.api + '/api/config', { headers }).then(r => r.json()),
    { invite_only: true, allow_guest: false });
  assert.equal((await fetch(h.api + '/api/coach/disclosure', { headers })).status, 404);
  const file = path.join(h.dataDir, 'coach.json');
  assert.equal(fs.readFileSync(file, 'utf8'), legacy);
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
});

test('GET /api/config: DEFAULT_LANG is public when set, absent when unset or malformed (#303)', async t => {
  const set = await startServer(t, { DEFAULT_LANG: 'pt-BR' });
  const anon = await fetch(`${set.api}/api/config`).then(r => r.json());
  assert.deepEqual(anon, { invite_only: true, allow_guest: false, default_lang: 'pt-BR' }, 'the sign-in screen can read it');

  const bad = await startServer(t, { DEFAULT_LANG: '<script>' });
  assert.equal('default_lang' in await fetch(`${bad.api}/api/config`).then(r => r.json()), false);

  const unset = await startServer(t, { DEFAULT_LANG: '' });
  assert.equal('default_lang' in await fetch(`${unset.api}/api/config`).then(r => r.json()), false);
});

test('retired outgoing integrations cannot be activated by old environment settings', async t => {
  const h = await startServer(t, { INTEGRATIONS: 'webhook' });
  const headers = { Cookie: `gymsid=${mint(UID)}`, Origin: 'http://localhost:8080' };
  const config = await fetch(`${h.api}/api/config`, { headers }).then(r => r.json());
  assert.equal('integrations' in config, false);
  assert.equal('coach' in config, false);
  assert.equal((await fetch(`${h.api}/api/integrations`, { headers })).status, 404);
  assert.equal(fs.existsSync(path.join(h.dataDir, 'integrations')), false);
});

test('retired watch relay routes are absent', async t => {
  const h = await startServer(t);
  const headers = { Cookie: 'gymsid=' + mint(UID), Origin: 'http://localhost:8080', 'Content-Type': 'application/json' };
  for (const [method, route] of [
    ['POST', 'pair'], ['POST', 'redeem'], ['GET', 'links'], ['POST', 'unlink'],
    ['PUT', 'snapshot'], ['GET', 'events'], ['POST', 'ack'], ['GET', 'box'], ['POST', 'box'],
  ]) {
    const res = await fetch(h.api + '/api/watch/' + route, { method, headers, ...(method === 'GET' ? {} : { body: '{}' }) });
    assert.equal(res.status, 404, method + ' ' + route);
  }
  assert.equal(fs.existsSync(path.join(h.dataDir, 'watch-' + UID + '.json')), false);
});
