/* A member's sharing log: who connected, what was agreed, who looked at what and who changed what.
 * One file per member, DATA_DIR/share/<uid>.json, outside the state document so a sync merge never
 * touches it. Entries are only ever appended; the one exception is a look, which is folded into
 * that day's line per person and category ("Marco looked at your workouts on 5 Nov", design 6.3),
 * so a dashboard that polls does not write a thousand lines. Only the member reads it. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { atomicWrite } from './durable.js';

const DAY = 86400000;
// Upstream Calendar and OAuth connectors used ordinary token event shapes too.
// Only explicitly marked events authored by Lite may participate in retention.
const RETENTION = 'lite-v1';
const retainedEvent = e => e?.retention === RETENTION && (
  e.ev === 'data.admin-view' || ['token.create', 'token.end', 'token.write'].includes(e.ev) ||
  (e.ev === 'access' && e.actor?.kind === 'token'));
const safe = uid => String(uid).replace(/[^a-zA-Z0-9_-]/g, '');

export function createShareLog({ dir, maxEntries = 5000, keepDays = 365, now = Date.now } = {}) {
  const file = uid => path.join(dir, safe(uid) + '.json');
  const cache = new Map();

  function read(uid) {
    if (cache.has(uid)) return cache.get(uid);
    let doc;
    try { doc = JSON.parse(fs.readFileSync(file(uid), 'utf8')); }
    catch (e) { if (e.code !== 'ENOENT') throw e; doc = { v: 1, log: [] }; }
    if (!doc || typeof doc !== 'object' || Array.isArray(doc) || !Array.isArray(doc.log)) throw new Error('Invalid sharing log');
    cache.set(uid, doc);
    return doc;
  }
  function write(uid, doc) {
    // Apply age/count retention only to currently authored events. Keep legacy
    // entries in their original order, even if their age exceeds that limit.
    const cut = keepDays > 0 ? now() - keepDays * DAY : -Infinity;
    const active = doc.log.filter(e => retainedEvent(e) && e.at >= cut);
    const recent = new Set(maxEntries > 0 ? active.slice(-maxEntries) : active);
    doc.log = doc.log.filter(e => !retainedEvent(e) || recent.has(e));
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    atomicWrite(file(uid), JSON.stringify(doc), 0o600);
    cache.set(uid, doc);
  }
  const actorOf = a => (a ? { kind: a.kind, id: a.id, name: String(a.name || '').slice(0, 60) } : null);

  return {
    /** Appends one event. `ev` is a short code ('grant.create', 'grant.end', 'data.admin-view', …);
     *  `peer` is the other side of a grant event (the trainer, the gym), kept apart from `msg` so
     *  a deleted trainer's name can be taken out again. */
    append(uid, { ev, actor, peer, cat, grantId, msg }) {
      const doc = structuredClone(read(uid));
      const entry = { id: 'l_' + crypto.randomBytes(6).toString('base64url'), at: now(), ev, retention: RETENTION,
        ...(actor ? { actor: actorOf(actor) } : {}), ...(peer ? { peer: actorOf(peer) } : {}), ...(cat ? { cat } : {}), ...(grantId ? { grantId } : {}),
        ...(msg ? { msg: String(msg).slice(0, 200) } : {}) };
      doc.log.push(entry);
      write(uid, doc);
      return entry;
    },
    /** A look at one category: counted into today's line for that person and category. */
    noteAccess(uid, actor, cat) {
      const doc = structuredClone(read(uid));
      const day = new Date(now()).toISOString().slice(0, 10);
      const hit = doc.log.findLast?.(e => retainedEvent(e) && e.ev === 'access' && e.day === day && e.cat === cat && e.actor?.id === actor.id && e.actor?.kind === actor.kind);
      if (hit) { hit.n = (hit.n || 1) + 1; hit.last = now(); }
      else doc.log.push({ id: 'l_' + crypto.randomBytes(6).toString('base64url'), at: now(), ev: 'access', retention: RETENTION, day, cat, actor: actorOf(actor), n: 1 });
      write(uid, doc);
    },
    /** Newest first, paged by `before` (an `at`). */
    list(uid, { limit = 100, before = Infinity } = {}) {
      const all = read(uid).log.filter(e => e.at < before);
      const rows = all.slice(-limit).reverse();
      return { log: rows, nextBefore: all.length > limit ? rows[rows.length - 1].at : null };
    },
    /** Account deleted: the member's own log goes with them. */
    remove(uid) {
      cache.delete(uid);
      try { fs.unlinkSync(file(uid)); } catch { /* never had one */ }
    }
  };
}
