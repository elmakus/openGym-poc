/* GET /api/config carries two kinds of fact. The flags the login screen and the pre-login boot
   need (invite_only for the invite field, allow_guest for "continue without account") are public
   — there is nobody to authenticate at the point they are read. The Coach block is not: it names
   the provider this instance talks to, which is exactly what GET /api/coach/disclosure refuses to
   answer without a session. */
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
  // The fixture provider is "connected" by definition (coach/config.js isConnected), which is all
  // publicConfig() needs to produce a block.
  fs.writeFileSync(path.join(dataDir, 'coach.json'), JSON.stringify({ enabled: true, provider: 'fixture' }));
  // MEDIA_UPLOADS=0: the answers below are compared whole, and they are about the login flags
  // and the Coach block. The public media block has its own tests in server-media.test.js.
  seed(dataDir);
  const child = spawn(process.execPath, ['server.js'], {
    cwd: API, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PORT: '0', DATA_DIR: dataDir, ORIGIN: 'http://localhost:8080', RP_ID: 'localhost', INVITE_ONLY: '1', ALLOW_GUEST: '0', COACH_DISABLED: '', MEDIA_UPLOADS: '0', ...env }
  });
  t.after(() => { child.kill('SIGKILL'); fs.rmSync(dataDir, { recursive: true, force: true }); });
  let log = '';
  child.stdout.on('data', d => { log += d; });
  child.stderr.on('data', d => { log += d; });
  const port = await boundPort(child, () => log);
  return { api: `http://127.0.0.1:${port}`, dataDir };
}

test('GET /api/config: the login flags are public, the Coach block needs a session', async t => {
  const h = await startServer(t);
  const config = headers => fetch(`${h.api}/api/config`, headers ? { headers } : undefined).then(r => r.json());

  // Nobody signed in — what the login screen and boot() actually read, and nothing else.
  const anon = await config();
  assert.deepEqual(anon, { invite_only: true, allow_guest: false }, 'no coach block for a stranger');

  // A session cookie gets the block, provider and all.
  const signedIn = await config({ Cookie: `gymsid=${mint(UID)}` });
  assert.equal(signedIn.invite_only, true);
  assert.equal(signedIn.allow_guest, false);
  assert.equal(signedIn.coach.enabled, true);
  assert.equal(signedIn.coach.provider, 'fixture');

  // The paired mobile app carries the same token in a header, and boot() reads this route with it.
  const paired = await config({ Authorization: `Bearer ${mint(UID)}` });
  assert.equal(paired.coach.provider, 'fixture');

  // A signature that does not verify is a stranger, not a session.
  const forged = await config({ Cookie: 'gymsid=u_cfg_1:99999999999999:0.notarealmac' });
  assert.deepEqual(forged, { invite_only: true, allow_guest: false });
});

test('a session always gets the key, so the client can tell "no Coach" from "not signed in"', async t => {
  const h = await startServer(t, { COACH_DISABLED: '1' });
  const config = headers => fetch(`${h.api}/api/config`, headers ? { headers } : undefined).then(r => r.json());

  // The client caches this answer for the page load. Without the key it cannot tell an instance
  // with no Coach from an answer made for nobody, and re-asks on every sign-in forever.
  assert.deepEqual(await config({ Cookie: `gymsid=${mint(UID)}` }), { invite_only: true, allow_guest: false, coach: null },
    'signed in, no Coach configured: the key is there and it is null');
  assert.deepEqual(await config(), { invite_only: true, allow_guest: false }, 'and a stranger gets no key at all');
});

test('no Coach configured: no block for anyone, signed in or not', async t => {
  const h = await startServer(t, { COACH_DISABLED: '1' });
  assert.deepEqual(await fetch(`${h.api}/api/config`).then(r => r.json()), { invite_only: true, allow_guest: false });
  const signedIn = await fetch(`${h.api}/api/config`, { headers: { Cookie: `gymsid=${mint(UID)}` } }).then(r => r.json());
  assert.equal(signedIn.coach, null, 'the key says "asked with a session"; null says "no Coach here"');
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
  assert.equal(config.coach.provider, 'fixture');
  assert.equal((await fetch(`${h.api}/api/integrations`, { headers })).status, 404);
  assert.equal(fs.existsSync(path.join(h.dataDir, 'integrations')), false);
});

test('restored legacy integration data stays inert while workout history syncs', async t => {
  const state = { _rev: 7, workouts: [{ id: 'w_old', d: '2026-11-01', name: 'Legacy', entries: [] }], routines: [] };
  const connections = JSON.stringify({ v: 1, connections: [{ id: 'old', provider: 'webhook' }] });
  const outbox = JSON.stringify({ jobs: [{ uid: UID, key: 'webhook:' + UID + ':old:workout.finished:w_old', nextAt: 0 }], failed: [], done: {} });
  const h = await startServer(t, { INTEGRATIONS: 'webhook' }, dir => {
    fs.writeFileSync(path.join(dir, 'state-' + UID + '.json'), JSON.stringify(state));
    fs.mkdirSync(path.join(dir, 'integrations'));
    fs.writeFileSync(path.join(dir, 'integrations', 'u-' + UID + '.json'), connections);
    fs.writeFileSync(path.join(dir, 'integrations', 'outbox.json'), outbox);
  });
  const headers = { Cookie: 'gymsid=' + mint(UID), Origin: 'http://localhost:8080', 'Content-Type': 'application/json' };
  const read = await fetch(h.api + '/api/data', { headers });
  assert.equal(read.status, 200);
  const old = await read.json();
  assert.equal(old.rev, 7);
  assert.deepEqual(old.state.workouts.map(w => w.id), ['w_old']);
  const next = { ...old.state, workouts: [...old.state.workouts, { id: 'w_new', d: '2026-12-01', name: 'New', entries: [] }] };
  const written = await fetch(h.api + '/api/data', { method: 'PUT', headers, body: JSON.stringify({ state: next, baseRev: 7 }) });
  assert.equal(written.status, 200);
  assert.equal((await written.json()).rev, 8);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(h.dataDir, 'state-' + UID + '.json'), 'utf8')).workouts.map(w => w.id), ['w_old', 'w_new']);
  assert.equal(fs.readFileSync(path.join(h.dataDir, 'integrations', 'u-' + UID + '.json'), 'utf8'), connections);
  assert.equal(fs.readFileSync(path.join(h.dataDir, 'integrations', 'outbox.json'), 'utf8'), outbox);
});
