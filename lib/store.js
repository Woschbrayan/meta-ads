// Tiny JSON-file store. Tokens are encrypted at rest with AES-256-GCM.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DATA_DIR = path.resolve('data');
const FILE = path.join(DATA_DIR, 'store.json');

let state = { users: {}, sessions: {}, deletions: {} };
let key = null;

export function initStore(secret) {
  key = crypto.createHash('sha256').update(String(secret)).digest();
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(FILE)) {
    try { state = { ...state, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) }; } catch { /* start fresh */ }
  }
}

let timer = null;
function save() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const tmp = FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(state, null, 2), { mode: 0o600 });
    fs.renameSync(tmp, FILE);
  }, 50);
}

export function encrypt(text) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([c.update(String(text), 'utf8'), c.final()]);
  return [iv.toString('base64'), c.getAuthTag().toString('base64'), enc.toString('base64')].join('.');
}

export function decrypt(blob) {
  if (!blob) return null;
  try {
    const [iv, tag, data] = blob.split('.').map((p) => Buffer.from(p, 'base64'));
    const d = crypto.createDecipheriv('aes-256-gcm', key, iv);
    d.setAuthTag(tag);
    return Buffer.concat([d.update(data), d.final()]).toString('utf8');
  } catch { return null; }
}

// ---- users
export function getUser(id) { return state.users[id] || null; }
export function allUsers() { return Object.values(state.users); }

export function upsertUser(id, patch) {
  state.users[id] = { ...(state.users[id] || { id, createdAt: new Date().toISOString(), selection: {} }), ...patch };
  save();
  return state.users[id];
}

export function setSelection(id, sel) {
  const u = state.users[id];
  if (!u) return null;
  u.selection = { ...(u.selection || {}), ...sel };
  save();
  return u.selection;
}

export function setPageTokens(id, map) {
  const u = state.users[id];
  if (!u) return;
  u.pageTokens = Object.fromEntries(Object.entries(map).map(([k, v]) => [k, encrypt(v)]));
  save();
}

export function getPageToken(id, pageId) {
  const u = state.users[id];
  return u?.pageTokens?.[pageId] ? decrypt(u.pageTokens[pageId]) : null;
}

export function userToken(id) {
  const u = state.users[id];
  return u?.token ? decrypt(u.token) : null;
}

export function deleteUser(id) {
  delete state.users[id];
  for (const [sid, s] of Object.entries(state.sessions)) if (s.userId === id) delete state.sessions[sid];
  save();
}

// ---- sessions
export function createSession(userId) {
  const sid = crypto.randomBytes(24).toString('hex');
  state.sessions[sid] = { userId, createdAt: Date.now() };
  save();
  return sid;
}
export function getSession(sid) { return sid ? state.sessions[sid] || null : null; }
export function destroySession(sid) { delete state.sessions[sid]; save(); }

// ---- data deletion requests (Meta data deletion callback)
export function recordDeletion(code, info) { state.deletions[code] = { ...info, at: new Date().toISOString() }; save(); }
export function getDeletion(code) { return state.deletions[code] || null; }
