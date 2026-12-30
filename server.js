// Wosch Software ADS — backend
// Facebook Login for Business + Graph/Marketing API proxy. Tokens never reach the browser.
import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import * as store from './lib/store.js';
import { graph, graphAll, initGraph, healthReport, GraphError } from './lib/graph.js';
import { legalPage } from './lib/legal.js';

try { process.loadEnvFile(); } catch { /* no .env file */ }

const cfg = {
  appId: process.env.META_APP_ID || '',
  appSecret: process.env.META_APP_SECRET || '',
  configId: process.env.META_LOGIN_CONFIG_ID || '',
  version: process.env.GRAPH_VERSION || 'v24.0',
  baseUrl: (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  port: Number(process.env.PORT || 3000),
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  graphBase: process.env.GRAPH_BASE || 'https://graph.facebook.com',
  dialogBase: process.env.DIALOG_BASE || 'https://www.facebook.com',
  autoSyncMinutes: Number(process.env.AUTO_SYNC_MINUTES || 0),
};
const REDIRECT_URI = `${cfg.baseUrl}/auth/facebook/callback`;
export const SCOPES = ['ads_read', 'ads_management', 'business_management', 'pages_show_list', 'pages_read_engagement', 'pages_read_user_content'];

store.initStore(cfg.secret);
initGraph(cfg);

const app = express();
app.set('trust proxy', 1);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// ---------- cookies / session
const SECURE = cfg.baseUrl.startsWith('https://');
function sign(v) { return v + '.' + crypto.createHmac('sha256', cfg.secret).update(v).digest('base64url'); }
function unsign(s) {
  if (!s) return null;
  const i = s.lastIndexOf('.');
  const v = s.slice(0, i);
  const expected = sign(v);
  return expected.length === s.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(s)) ? v : null;
}
function cookies(req) {
  return Object.fromEntries((req.headers.cookie || '').split(';').filter(Boolean).map((c) => {
    const i = c.indexOf('=');
    return [c.slice(0, i).trim(), decodeURIComponent(c.slice(i + 1).trim())];
  }));
}
function setCookie(res, name, value, maxAgeSec) {
  const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAgeSec}`];
  if (SECURE) parts.push('Secure');
  res.append('Set-Cookie', parts.join('; '));
}

app.use((req, _res, next) => {
  const sid = unsign(cookies(req).wsid);
  const s = store.getSession(sid);
  req.sid = s ? sid : null;
  req.user = s ? store.getUser(s.userId) : null;
  next();
});

function requireUser(req, res, next) {
  if (!req.user || !store.userToken(req.user.id)) return res.status(401).json({ error: { message: 'Not connected to Meta', code: 'NOT_CONNECTED' } });
  req.token = store.userToken(req.user.id);
  next();
}

const wrap = (fn) => (req, res) => fn(req, res).catch((e) => {
  if (e instanceof GraphError) {
    if (e.tokenInvalid && req.user) store.upsertUser(req.user.id, { tokenInvalid: true });
    return res.status(e.status >= 400 && e.status < 600 ? e.status : 502).json({
      error: { message: e.message, code: e.code, subcode: e.subcode, fbtrace_id: e.fbtrace_id, tokenInvalid: e.tokenInvalid, rateLimited: e.rateLimited },
    });
  }
  console.error(e);
  res.status(500).json({ error: { message: e.message || 'Internal error' } });
});

const call = (req, method, p, params, permission, token) =>
  graph(method, p, { token: token || req.token, params, userId: req.user?.id, permission });

// ---------- Facebook Login for Business
app.get('/auth/facebook', (req, res) => {
  if (!cfg.appId || !cfg.appSecret) return res.redirect('/?error=' + encodeURIComponent('META_APP_ID / META_APP_SECRET are not configured on the server.'));
  const state = crypto.randomBytes(16).toString('hex');
  setCookie(res, 'wstate', sign(state), 600);
  const u = new URL(`${cfg.dialogBase}/${cfg.version}/dialog/oauth`);
  u.searchParams.set('client_id', cfg.appId);
  u.searchParams.set('redirect_uri', REDIRECT_URI);
  u.searchParams.set('state', state);
  u.searchParams.set('response_type', 'code');
  if (cfg.configId) {
    u.searchParams.set('config_id', cfg.configId); // Facebook Login for Business configuration
  } else {
    u.searchParams.set('scope', SCOPES.join(','));
  }
  if (req.query.rerequest) u.searchParams.set('auth_type', 'rerequest');
  res.redirect(u.toString());
});

app.get('/auth/facebook/callback', async (req, res) => {
  const fail = (msg) => res.redirect('/?error=' + encodeURIComponent(msg));
  try {
    if (req.query.error) return fail(req.query.error_description || req.query.error_reason || 'Login was cancelled.');
    const state = unsign(cookies(req).wstate);
    setCookie(res, 'wstate', '', 0);
    if (!state || state !== req.query.state) return fail('Login session expired. Please try again.');

    const short = await graph('GET', '/oauth/access_token', {
      params: { client_id: cfg.appId, client_secret: cfg.appSecret, redirect_uri: REDIRECT_URI, code: req.query.code },
      permission: 'login',
    });
    // Exchange for a long-lived (~60 days) user token.
    let token = short.access_token;
    let expiresIn = short.expires_in;
    try {
      const long = await graph('GET', '/oauth/access_token', {
        params: { grant_type: 'fb_exchange_token', client_id: cfg.appId, client_secret: cfg.appSecret, fb_exchange_token: token },
        permission: 'login',
      });
      token = long.access_token;
      expiresIn = long.expires_in;
    } catch { /* Login for Business system-user tokens may not be exchangeable; keep the original */ }

    const me = await graph('GET', '/me', { token, params: { fields: 'id,name,picture.width(96){url}' }, permission: 'public_profile' });
    store.upsertUser(me.id, {
      name: me.name,
      picture: me.picture?.data?.url || null,
      token: store.encrypt(token),
      tokenInvalid: false,
      tokenExpiresAt: expiresIn ? new Date(Date.now() + expiresIn * 1000).toISOString() : null,
      connectedAt: new Date().toISOString(),
    });
    if (req.sid) store.destroySession(req.sid);
    const sid = store.createSession(me.id);
    setCookie(res, 'wsid', sign(sid), 60 * 60 * 24 * 30);
    res.redirect('/#/setup');
  } catch (e) {
    fail(e.message || 'Could not complete login.');
  }
});

app.post('/auth/logout', (req, res) => {
  if (req.sid) store.destroySession(req.sid);
  setCookie(res, 'wsid', '', 0);
  res.json({ ok: true });
});

// ---------- API
app.get('/api/me', (req, res) => {
  const u = req.user;
  res.json({
    appConfigured: !!(cfg.appId && cfg.appSecret),
    usesLoginForBusiness: !!cfg.configId,
    graphVersion: cfg.version,
    scopes: SCOPES,
    connected: !!(u && u.token && !u.tokenInvalid),
    user: u ? { id: u.id, name: u.name, picture: u.picture, connectedAt: u.connectedAt, tokenExpiresAt: u.tokenExpiresAt, tokenInvalid: !!u.tokenInvalid } : null,
    selection: u?.selection || {},
  });
});

app.get('/api/permissions', requireUser, wrap(async (req, res) => {
  const r = await call(req, 'GET', '/me/permissions', {}, 'public_profile');
  res.json(r.data || []);
}));

app.post('/api/selection', requireUser, (req, res) => {
  const allowed = ['businessId', 'businessName', 'adAccountId', 'adAccountName', 'currency', 'pageId', 'pageName'];
  const sel = Object.fromEntries(Object.entries(req.body || {}).filter(([k]) => allowed.includes(k)));
  res.json(store.setSelection(req.user.id, sel));
});

// business_management
app.get('/api/businesses', requireUser, wrap(async (req, res) => {
  res.json(await graphAll('/me/businesses', { token: req.token, userId: req.user.id, permission: 'business_management', params: { fields: 'id,name,verification_status,created_time,profile_picture_uri' } }));
}));

app.get('/api/businesses/:id/assets', requireUser, wrap(async (req, res) => {
  const id = encodeURIComponent(req.params.id);
  const o = { token: req.token, userId: req.user.id, permission: 'business_management' };
  const acc = 'id,account_id,name,account_status,currency,timezone_name,amount_spent';
  const settle = (p) => p.then((data) => ({ data }), (e) => ({ data: [], error: e.message }));
  const [owned, client, pages, info] = await Promise.all([
    settle(graphAll(`/${id}/owned_ad_accounts`, { ...o, params: { fields: acc } })),
    settle(graphAll(`/${id}/client_ad_accounts`, { ...o, params: { fields: acc } })),
    settle(graphAll(`/${id}/owned_pages`, { ...o, params: { fields: 'id,name,category,picture{url}' } })),
    call(req, 'GET', `/${id}`, { fields: 'id,name,verification_status,created_time,primary_page{id,name}' }, 'business_management'),
  ]);
  res.json({ business: info, ownedAdAccounts: owned, clientAdAccounts: client, ownedPages: pages });
}));

// ads_read
const ACCOUNT_FIELDS = 'id,account_id,name,account_status,currency,timezone_name,amount_spent,business{id,name}';
app.get('/api/adaccounts', requireUser, wrap(async (req, res) => {
  res.json(await graphAll('/me/adaccounts', { token: req.token, userId: req.user.id, permission: 'ads_read', params: { fields: ACCOUNT_FIELDS } }));
}));

const PRESETS = new Set(['today', 'yesterday', 'last_7d', 'last_14d', 'last_30d', 'last_90d', 'this_month', 'last_month', 'maximum']);
const preset = (q) => (PRESETS.has(q) ? q : 'last_30d');
const actId = (id) => (String(id).startsWith('act_') ? String(id) : `act_${id}`).replace(/[^\w]/g, '');
const INSIGHT_FIELDS = 'spend,impressions,reach,clicks,ctr,cpc,cpm,frequency,actions';

app.get('/api/adaccounts/:id/overview', requireUser, wrap(async (req, res) => {
  const a = actId(req.params.id);
  const datePreset = preset(req.query.preset);
  const [account, totals, daily] = await Promise.all([
    call(req, 'GET', `/${a}`, { fields: ACCOUNT_FIELDS }, 'ads_read'),
    call(req, 'GET', `/${a}/insights`, { fields: INSIGHT_FIELDS, date_preset: datePreset }, 'ads_read'),
    call(req, 'GET', `/${a}/insights`, { fields: 'spend,impressions,clicks,reach', date_preset: datePreset, time_increment: 1, limit: 100 }, 'ads_read'),
  ]);
  res.json({ account, totals: totals.data?.[0] || null, daily: daily.data || [], preset: datePreset });
}));

app.get('/api/adaccounts/:id/campaigns', requireUser, wrap(async (req, res) => {
  const a = actId(req.params.id);
  const datePreset = preset(req.query.preset);
  const list = await graphAll(`/${a}/campaigns`, {
    token: req.token, userId: req.user.id, permission: 'ads_read',
    params: {
      fields: `id,name,status,effective_status,objective,daily_budget,lifetime_budget,budget_remaining,start_time,stop_time,updated_time,insights.date_preset(${datePreset}){spend,impressions,reach,clicks,ctr,cpc}`,
    },
  });
  res.json(list);
}));

app.get('/api/campaigns/:id/adsets', requireUser, wrap(async (req, res) => {
  const id = encodeURIComponent(req.params.id);
  res.json(await graphAll(`/${id}/adsets`, {
    token: req.token, userId: req.user.id, permission: 'ads_read',
    params: { fields: 'id,name,status,effective_status,daily_budget,lifetime_budget,optimization_goal,billing_event,insights.date_preset(last_30d){spend,impressions,clicks}' },
  }));
}));

// Ads of a campaign (grouped by ad set in the UI) — ads_read
app.get('/api/campaigns/:id/ads', requireUser, wrap(async (req, res) => {
  const id = encodeURIComponent(req.params.id);
  const datePreset = preset(req.query.preset);
  res.json(await graphAll(`/${id}/ads`, {
    token: req.token, userId: req.user.id, permission: 'ads_read',
    params: {
      fields: `id,name,status,effective_status,adset_id,updated_time,creative{id,name,title,body,thumbnail_url,image_url,object_type},insights.date_preset(${datePreset}){spend,impressions,clicks,ctr,cpc}`,
      thumbnail_width: 160, thumbnail_height: 160,
    },
  }));
}));

// Ad preview rendered by Meta (iframe) — ads_read
const PREVIEW_FORMATS = new Set(['MOBILE_FEED_STANDARD', 'DESKTOP_FEED_STANDARD', 'INSTAGRAM_STANDARD', 'INSTAGRAM_STORY', 'INSTAGRAM_REELS', 'FACEBOOK_STORY_MOBILE', 'FACEBOOK_REELS_MOBILE']);
app.get('/api/ads/:id/preview', requireUser, wrap(async (req, res) => {
  const format = PREVIEW_FORMATS.has(req.query.format) ? req.query.format : 'MOBILE_FEED_STANDARD';
  const r = await call(req, 'GET', `/${encodeURIComponent(req.params.id)}/previews`, { ad_format: format }, 'ads_read');
  const body = r.data?.[0]?.body || '';
  const attr = (n) => (body.match(new RegExp(`${n}="([^"]+)"`)) || [])[1];
  const src = (attr('src') || '').replace(/&amp;/g, '&');
  if (!/^https:\/\/([a-z]+\.)?facebook\.com\//.test(src)) return res.status(404).json({ error: { message: 'Meta did not return a preview for this format.' } });
  res.json({ format, src, width: Number(attr('width')) || 540, height: Number(attr('height')) || 690 });
}));

// ads_management
const CAMPAIGN_FIELDS = 'id,name,status,effective_status,daily_budget,lifetime_budget,updated_time';
app.post('/api/campaigns/:id/status', requireUser, wrap(async (req, res) => {
  const status = String(req.body?.status || '').toUpperCase();
  if (!['ACTIVE', 'PAUSED'].includes(status)) return res.status(400).json({ error: { message: 'status must be ACTIVE or PAUSED' } });
  const id = encodeURIComponent(req.params.id);
  await call(req, 'POST', `/${id}`, { status }, 'ads_management');
  res.json(await call(req, 'GET', `/${id}`, { fields: CAMPAIGN_FIELDS }, 'ads_management'));
}));

app.post('/api/campaigns/:id/budget', requireUser, wrap(async (req, res) => {
  const amount = Math.round(Number(req.body?.daily_budget));
  if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ error: { message: 'daily_budget must be a positive integer in the account currency minor unit' } });
  const id = encodeURIComponent(req.params.id);
  await call(req, 'POST', `/${id}`, { daily_budget: amount }, 'ads_management');
  res.json(await call(req, 'GET', `/${id}`, { fields: CAMPAIGN_FIELDS }, 'ads_management'));
}));

app.post('/api/adsets/:id/status', requireUser, wrap(async (req, res) => {
  const status = String(req.body?.status || '').toUpperCase();
  if (!['ACTIVE', 'PAUSED'].includes(status)) return res.status(400).json({ error: { message: 'status must be ACTIVE or PAUSED' } });
  const id = encodeURIComponent(req.params.id);
  await call(req, 'POST', `/${id}`, { status }, 'ads_management');
  res.json(await call(req, 'GET', `/${id}`, { fields: 'id,name,status,effective_status' }, 'ads_management'));
}));

// pages_show_list
app.get('/api/pages', requireUser, wrap(async (req, res) => {
  const pages = await graphAll('/me/accounts', {
    token: req.token, userId: req.user.id, permission: 'pages_show_list',
    params: { fields: 'id,name,category,picture{url},tasks,access_token' },
  });
  store.setPageTokens(req.user.id, Object.fromEntries(pages.filter((p) => p.access_token).map((p) => [p.id, p.access_token])));
  res.json(pages.map(({ access_token, ...p }) => p)); // never send Page tokens to the browser
}));

// pages_read_engagement
const postsBlocked = new Map();
async function pageToken(req, pageId) {
  let t = store.getPageToken(req.user.id, pageId);
  if (!t) {
    const r = await call(req, 'GET', `/${encodeURIComponent(pageId)}`, { fields: 'access_token' }, 'pages_show_list');
    t = r.access_token;
  }
  return t || req.token;
}

app.get('/api/pages/:id', requireUser, wrap(async (req, res) => {
  const id = req.params.id;
  const t = await pageToken(req, id);
  res.json(await call(req, 'GET', `/${encodeURIComponent(id)}`, {
    fields: 'id,name,about,category,fan_count,followers_count,link,website,picture.width(200){url},cover{source}',
  }, 'pages_read_engagement', t));
}));

app.get('/api/pages/:id/posts', requireUser, wrap(async (req, res) => {
  const id = req.params.id;
  const t = await pageToken(req, id);
  // A permission error here is permanent for this Page: remember it so we don't keep
  // repeating a failing call (that would raise the Marketing API error rate).
  const key = `${req.user.id}:${id}`;
  const blocked = postsBlocked.get(key);
  if (blocked && blocked.until > Date.now()) return res.json({ data: [], unavailable: blocked.reason });
  try {
    const r = await call(req, 'GET', `/${encodeURIComponent(id)}/published_posts`, {
      fields: 'id,message,created_time,full_picture,permalink_url,shares,reactions.summary(total_count).limit(0),comments.summary(total_count).limit(0)',
      limit: 12,
    }, 'pages_read_user_content', t);
    res.json({ data: r.data || [] });
  } catch (e) {
    if (e instanceof GraphError && [10, 200].includes(e.code)) {
      postsBlocked.set(key, { until: Date.now() + 6 * 3600e3, reason: e.message });
      return res.json({ data: [], unavailable: e.message });
    }
    throw e;
  }
}));

// API health (Marketing API Access Tier monitoring)
app.get('/api/health', (req, res) => res.json(healthReport()));

// Disconnect + delete: revokes the app's permissions on Meta and deletes every stored record.
app.post('/api/account/delete', requireUser, wrap(async (req, res) => {
  try { await call(req, 'DELETE', '/me/permissions', {}, 'public_profile'); } catch { /* token may already be invalid */ }
  store.deleteUser(req.user.id);
  setCookie(res, 'wsid', '', 0);
  res.json({ ok: true });
}));

// ---------- Meta callbacks (App settings > Basic / Facebook Login settings)
function parseSignedRequest(sr) {
  if (!sr || !cfg.appSecret) return null;
  const [sig, payload] = String(sr).split('.');
  const expected = crypto.createHmac('sha256', cfg.appSecret).update(payload).digest('base64url');
  if (sig !== expected) return null;
  try { return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')); } catch { return null; }
}

app.post('/meta/deauthorize', (req, res) => {
  const data = parseSignedRequest(req.body.signed_request);
  if (!data) return res.status(400).json({ error: 'invalid signed_request' });
  if (data.user_id) store.upsertUser(data.user_id, { token: null, tokenInvalid: true, pageTokens: {} });
  res.json({ ok: true });
});

app.post('/meta/data-deletion', (req, res) => {
  const data = parseSignedRequest(req.body.signed_request);
  if (!data) return res.status(400).json({ error: 'invalid signed_request' });
  const code = crypto.randomBytes(8).toString('hex');
  if (data.user_id) store.deleteUser(data.user_id);
  store.recordDeletion(code, { status: 'completed' });
  res.json({ url: `${cfg.baseUrl}/data-deletion?code=${code}`, confirmation_code: code });
});

// ---------- legal pages (required URLs in App settings)
for (const page of ['privacy', 'terms', 'data-deletion']) {
  app.get(`/${page}`, (req, res) => res.type('html').send(legalPage(page, { baseUrl: cfg.baseUrl, deletion: req.query.code ? store.getDeletion(String(req.query.code)) : null, code: req.query.code })));
}

app.use(express.static(path.resolve('public'), { extensions: ['html'] }));
app.get('*', (_req, res) => res.sendFile(path.resolve('public', 'index.html')));

// ---------- optional background refresh of connected assets
async function autoSync() {
  for (const u of store.allUsers()) {
    const token = store.userToken(u.id);
    if (!token || u.tokenInvalid) continue;
    const o = { token, userId: u.id };
    try {
      if (u.selection?.adAccountId) {
        const a = actId(u.selection.adAccountId);
        await graph('GET', `/${a}/insights`, { ...o, permission: 'ads_read', params: { fields: INSIGHT_FIELDS, date_preset: 'last_7d' } });
        await graph('GET', `/${a}/campaigns`, { ...o, permission: 'ads_read', params: { fields: 'id,name,effective_status', limit: 100 } });
      }
      if (u.selection?.pageId) {
        const pt = store.getPageToken(u.id, u.selection.pageId) || token;
        await graph('GET', `/${u.selection.pageId}`, { ...o, token: pt, permission: 'pages_read_engagement', params: { fields: 'id,fan_count,followers_count' } });
      }
    } catch (e) {
      if (e.tokenInvalid) store.upsertUser(u.id, { tokenInvalid: true });
    }
  }
}
if (cfg.autoSyncMinutes > 0) setInterval(autoSync, cfg.autoSyncMinutes * 60000).unref();

app.listen(cfg.port, () => {
  console.log(`Wosch Software ADS running on ${cfg.baseUrl} (port ${cfg.port})`);
  console.log(`OAuth redirect URI: ${REDIRECT_URI}`);
  if (!cfg.appId || !cfg.appSecret) console.warn('!! META_APP_ID / META_APP_SECRET missing — copy .env.example to .env');
});
