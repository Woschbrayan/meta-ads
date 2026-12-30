// Wosch Software ADS — single page app (no build step)
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

const S = {
  me: null,
  preset: ls.get('preset', 'last_30d'),
  review: ls.get('review', false),
  setupStep: 1,
  campaignFilter: 'all',
  pageSel: null,
  bizSel: null,
};
if (new URLSearchParams(location.search).get('review') === '1') { S.review = true; ls.set('review', true); }

// ---------------------------------------------------------------- icons
const P = {
  grid: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
  flag: '<path d="M4 22V4"/><path d="M4 4h12l-2 4 2 4H4"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M2 13h20"/>',
  pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  ext: '<path d="M7 17 17 7M8 7h9v9"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  cursor: '<path d="m4 4 7 17 2.5-7.5L21 11z"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4M12 2v13"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
  pencil: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
};
const ic = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
const FB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07"/></svg>';
const BRAND = `<a class="brand" href="#/overview" aria-label="Wosch Software ADS home"><img src="/assets/w-original.png" alt=""><span class="name"><b>Wosch</b> <span class="light">Software</span><span class="tag">ADS</span></span></a>`;
const obj = (name, size, style = '') => `<span class="obj o-${name}" style="width:${size}px;height:${size}px;${style}" aria-hidden="true"></span>`;
const perm = (p) => `<span class="perm" title="Meta permission used on this screen">${ic('lock')}${esc(p)}</span>`;

// ---------------------------------------------------------------- format
const ZERO_DEC = new Set(['CLP', 'COP', 'CRC', 'HUF', 'ISK', 'IDR', 'JPY', 'KRW', 'PYG', 'TWD', 'VND']);
const cur = () => S.me?.selection?.currency || 'USD';
const money = (v, c = cur()) => { const n = Number(v || 0); try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: c, maximumFractionDigits: 2 }).format(n); } catch { return n.toFixed(2) + ' ' + c; } };
const minor = (v, c = cur()) => Number(v || 0) / (ZERO_DEC.has(c) ? 1 : 100);
const toMinor = (v, c = cur()) => Math.round(Number(v) * (ZERO_DEC.has(c) ? 1 : 100));
const num = (v) => new Intl.NumberFormat('en-US').format(Math.round(Number(v || 0)));
const compact = (v) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(Number(v || 0));
const pct = (v) => (v === undefined || v === null || v === '' ? '—' : Number(v).toFixed(2) + '%');
const date = (d) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—');
const dateTime = (d) => (d ? new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—');
const initials = (n) => String(n || '?').split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase();
const titleCase = (s) => String(s || '').toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const PRESETS = [['today', 'Today'], ['yesterday', 'Yesterday'], ['last_7d', 'Last 7 days'], ['last_14d', 'Last 14 days'], ['last_30d', 'Last 30 days'], ['last_90d', 'Last 90 days'], ['this_month', 'This month'], ['last_month', 'Last month'], ['maximum', 'Maximum']];
const presetLabel = () => (PRESETS.find((p) => p[0] === S.preset) || PRESETS[4])[1];

const ACCOUNT_STATUS = { 1: ['Active', 'green'], 2: ['Disabled', 'red'], 3: ['Unsettled', 'amber'], 7: ['Pending risk review', 'amber'], 8: ['Pending settlement', 'amber'], 9: ['In grace period', 'amber'], 100: ['Pending closure', 'grey'], 101: ['Closed', 'grey'], 201: ['Any active', 'green'], 202: ['Any closed', 'grey'] };
const accStatus = (s) => { const [l, c] = ACCOUNT_STATUS[s] || ['Unknown', 'grey']; return `<span class="chip ${c}"><i></i>${l}</span>`; };
function deliveryChip(s) {
  const map = { ACTIVE: 'green', PAUSED: 'grey', CAMPAIGN_PAUSED: 'grey', ADSET_PAUSED: 'grey', ARCHIVED: 'grey', DELETED: 'red', DISAPPROVED: 'red', WITH_ISSUES: 'red', PENDING_REVIEW: 'amber', IN_PROCESS: 'amber', PREAPPROVED: 'amber', PENDING_BILLING_INFO: 'amber' };
  return `<span class="chip ${map[s] || 'blue'}"><i></i>${esc(titleCase(s))}</span>`;
}

// ---------------------------------------------------------------- api
class ApiError extends Error { constructor(e, status) { super(e?.message || 'Request failed'); Object.assign(this, e || {}); this.httpStatus = status; } }
async function api(path, opts = {}) {
  const res = await fetch(path, { method: opts.method || 'GET', headers: opts.body ? { 'content-type': 'application/json' } : {}, body: opts.body ? JSON.stringify(opts.body) : undefined, credentials: 'same-origin' });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new ApiError(json.error, res.status);
    if (res.status === 401 || err.tokenInvalid) { S.me = await (await fetch('/api/me')).json(); route(); }
    throw err;
  }
  return json;
}
const errBox = (e) => `<div class="err-box" role="alert"><b>Meta API error.</b> ${esc(e.message)}${e.code ? `<br><span class="mono">code ${esc(e.code)}${e.subcode ? ' · subcode ' + esc(e.subcode) : ''}${e.fbtrace_id ? ' · fbtrace_id ' + esc(e.fbtrace_id) : ''}</span>` : ''}</div>`;
const skel = (h = 120) => `<div class="skel" style="height:${h}px"></div>`;

// ---------------------------------------------------------------- ui helpers
function toast(msg, ok = true) {
  const t = document.createElement('div');
  t.className = 'toast ' + (ok ? 'ok' : 'bad');
  t.innerHTML = ic(ok ? 'check' : 'info') + `<span>${msg}</span>`;
  $('#toasts').append(t);
  setTimeout(() => t.remove(), 5200);
}
function modal({ title, body, confirm = 'Confirm', danger = false, input = null }) {
  return new Promise((resolve) => {
    const o = document.createElement('div');
    o.className = 'overlay';
    o.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="m-t"><h3 id="m-t">${title}</h3><p>${body}</p>
      ${input ? `<label for="m-in">${esc(input.label)}</label><input id="m-in" type="number" min="1" step="0.01" value="${esc(input.value)}">` : ''}
      <div class="actions"><button class="btn ghost" data-r="0">Cancel</button><button class="btn ${danger ? 'danger' : ''}" data-r="1">${confirm}</button></div></div>`;
    const close = (v) => { o.remove(); document.removeEventListener('keydown', key); resolve(v); };
    const key = (e) => { if (e.key === 'Escape') close(false); };
    document.addEventListener('keydown', key);
    o.addEventListener('click', (e) => {
      if (e.target === o) return close(false);
      const r = e.target.closest('[data-r]');
      if (r) close(r.dataset.r === '1' ? (input ? $('#m-in', o).value : true) : false);
    });
    document.body.append(o);
    ($('#m-in', o) || $('[data-r="1"]', o)).focus();
  });
}
function caption(step, permission, text) {
  const c = $('#caption');
  document.body.classList.toggle('review', !!S.review);
  if (!S.review) { c.hidden = true; return; }
  c.hidden = false;
  c.innerHTML = `${step ? `<span class="stepno">${esc(step)}</span>` : ''}${permission ? `<span class="perm">${esc(permission)}</span>` : ''}<span>${esc(text)}</span>`;
}
async function saveSelection(sel) {
  S.me.selection = await api('/api/selection', { method: 'POST', body: sel });
  const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v || 'Not selected'; };
  set('hdr-biz', S.me.selection.businessName); set('hdr-acc', S.me.selection.adAccountName); set('hdr-page', S.me.selection.pageName);
}

// ---------------------------------------------------------------- landing
function landing() {
  const err = new URLSearchParams(location.search).get('error');
  const SC = [
    ['business_management', 'Select your business portfolio and load the ad accounts and Pages it owns.'],
    ['ads_read', 'Show campaigns, budgets and performance metrics (spend, reach, clicks, CTR, CPC).'],
    ['ads_management', 'Pause or activate campaigns and ad sets and change daily budgets when you click an action.'],
    ['pages_show_list', 'List the Facebook Pages you manage so you can choose one.'],
    ['pages_read_engagement', 'Show Page details, followers and Page likes.'],
    ['pages_read_user_content', 'Show recent Page posts with their reactions, comments and shares.'],
  ];
  $('#app').innerHTML = `
  <div class="landing">
    <section class="hero" aria-label="About">
      ${BRAND}
      <div style="margin-top:58px">
        <span class="eyebrow">Meta Ads reporting & management</span>
        <h1>All your Meta ads.<br>One clear dashboard.</h1>
        <p>Connect your business portfolio to follow ad performance, manage campaign delivery and read Page engagement — in one place.</p>
      </div>
      <div class="orbit" aria-hidden="true">
        <span class="ring" style="width:320px;height:320px"></span><span class="ring" style="width:440px;height:440px;border-color:#E2EBFA"></span>
        ${obj('chart', 170, 'position:absolute;left:calc(50% + 40px);top:calc(50% - 20px);transform:rotate(6deg)')}${obj('people', 96, 'position:absolute;left:calc(50% - 190px);top:calc(50% - 130px);transform:rotate(-8deg);opacity:.9')}
        <div class="float" style="left:calc(50% - 70px);top:calc(50% - 150px);transform:rotate(3deg);min-width:190px;z-index:2">Amount spent<strong>Live from Meta</strong><div class="bars"><i style="height:35%"></i><i style="height:55%"></i><i style="height:42%"></i><i style="height:72%"></i><i style="height:60%"></i><i style="height:94%"></i><i style="height:80%"></i></div></div>
        <div class="float" style="z-index:2;left:calc(50% - 200px);top:calc(50% + 70px);transform:rotate(-3deg);display:flex;gap:10px;align-items:center"><span class="chip green"><i></i>Active</span>Campaign delivery under control</div>
      </div>
      <div class="footnote"><span>Wosch Software · Strategy, design and development.</span><span><a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> · <a href="/data-deletion">Data deletion</a></span></div>
    </section>
    <section class="connect" aria-label="Connect">
      <div class="inner">
        <span class="icon-tile">${obj('folder', 44)}</span>
        <span class="eyebrow">Step 1 · Connect</span>
        <h2>Connect your<br>Meta account.</h2>
        <p class="lead">Sign in with Facebook Login for Business and choose the business portfolio, ad account and Page you want to use. You can disconnect at any time.</p>
        ${err ? `<div class="alert err" role="alert">${ic('info')}<span>${esc(err)}</span></div>` : ''}
        ${!S.me.appConfigured ? `<div class="alert warn">${ic('info')}<span>The server is missing META_APP_ID / META_APP_SECRET. Copy <b>.env.example</b> to <b>.env</b> and fill in your app credentials.</span></div>` : ''}
        <a class="btn fb" href="/auth/facebook" id="connect-btn">${FB}Continue with Facebook</a>
        <ul class="scopes" aria-label="Permissions requested">
          ${SC.map(([p, t]) => `<li>${perm(p)}<span>${t}</span></li>`).join('')}
        </ul>
        <p style="font-size:11.5px;color:#9AA3B1;line-height:1.7;margin-top:18px">We only access the assets you select during login. Tokens are encrypted on our server and never shared. See our <a href="/privacy">Privacy Policy</a>.</p>
      </div>
    </section>
  </div>`;
  caption('STEP 1 · LOGIN', 'Facebook Login for Business', 'The user starts logged out and clicks "Continue with Facebook" to connect their Meta business account.');
}

// ---------------------------------------------------------------- shell
const NAV = [
  ['overview', 'Overview', 'grid'],
  ['campaigns', 'Campaigns', 'megaphone'],
  ['pages', 'Pages', 'flag'],
  ['business', 'Business assets', 'briefcase'],
  ['health', 'API health', 'pulse'],
  ['settings', 'Settings', 'gear'],
];
function shell(active, crumb) {
  const sel = S.me.selection || {};
  const u = S.me.user || {};
  $('#app').innerHTML = `
  <div class="shell">
    <aside class="side">
      ${BRAND}
      <span class="label">MAIN</span>
      <nav class="nav" aria-label="Main">
        ${NAV.filter(([k]) => !(S.review && k === 'health')).map(([k, l, i]) => `<a href="#/${k}" class="${active === k ? 'active' : ''}" ${active === k ? 'aria-current="page"' : ''}>${ic(i)}${l}</a>`).join('')}
      </nav>
      <div class="promo"><span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--blue);margin-right:6px"></span>Connected assets<p>Change the business portfolio, ad account or Page at any time.</p><a class="btn ghost sm" style="width:100%;justify-content:space-between" href="#/setup">Change assets <span style="color:var(--blue)">↗</span></a></div>
    </aside>
    <div class="main">
      <header class="top">
        <span class="crumbs">Workspace<span>/</span><b>${esc(crumb)}</b></span>
        <div class="assets">
          <a class="asset" href="#/setup" title="Business portfolio">${ic('briefcase')}<span><small>Business</small><span id="hdr-biz">${esc(sel.businessName || 'Not selected')}</span></span></a>
          <a class="asset" href="#/setup" title="Ad account">${ic('megaphone')}<span><small>Ad account</small><span id="hdr-acc">${esc(sel.adAccountName || 'Not selected')}</span></span></a>
          <a class="asset" href="#/setup" title="Facebook Page">${ic('flag')}<span><small>Page</small><span id="hdr-page">${esc(sel.pageName || 'Not selected')}</span></span></a>
          <a class="user" href="#/settings" aria-label="Account settings" style="text-decoration:none"><span class="avatar">${u.picture ? `<img src="${esc(u.picture)}" alt="">` : initials(u.name)}</span><span>${esc(u.name || '')}</span></a>
        </div>
      </header>
      <main class="content" id="view"></main>
    </div>
  </div>`;
  return $('#view');
}
const presetSelect = () => `<label for="preset" class="sr">Date range</label><select id="preset" class="sel">${PRESETS.map(([v, l]) => `<option value="${v}" ${v === S.preset ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
function bindPreset(el, rerun) {
  const s = $('#preset', el);
  if (s) s.onchange = () => { S.preset = s.value; ls.set('preset', s.value); rerun(); };
}
function needAccount(el) {
  el.innerHTML = `<div class="card empty">${obj('folder', 90, 'display:block;margin:0 auto 12px')}<b>No ad account selected</b>Choose a business portfolio and an ad account to load reports.<div style="margin-top:16px"><a class="btn" href="#/setup">Select assets ${ic('arrow')}</a></div></div>`;
}

// ---------------------------------------------------------------- setup (business → ad account → page)
async function viewSetup() {
  const el = shell('', 'Connect assets');
  const step = S.setupStep;
  const sel = S.me.selection || {};
  const stepEl = (n, label, val) => `<div class="step ${step === n ? 'on' : ''} ${step > n ? 'done' : ''}"><span class="n">${step > n ? '✓' : n}</span><span><b style="display:block;font-size:12.5px;color:var(--ink)">${label}</b>${esc(val || 'Not selected')}</span></div>`;
  el.innerHTML = `
    <div class="head"><div><span class="eyebrow">Setup · Step ${step} of 3</span><h1>Choose your assets.</h1><p>Pick the business portfolio, ad account and Facebook Page this dashboard will work with.</p></div></div>
    <div class="steps">${stepEl(1, 'Business portfolio', sel.businessName)}${stepEl(2, 'Ad account', sel.adAccountName)}${stepEl(3, 'Facebook Page', sel.pageName)}</div>
    <section class="card" id="step-body">${skel(180)}</section>`;
  const body = $('#step-body', el);

  if (step === 1) {
    caption('STEP 2 · SELECT BUSINESS', 'business_management', 'The app lists the business portfolios the user manages. The user selects one to load its business assets.');
    try {
      const list = await api('/api/businesses');
      body.innerHTML = `<div class="card-head"><div><h2>Select a business portfolio</h2><p class="sub">Loaded from GET /me/businesses</p></div>${perm('business_management')}</div>
        ${list.length ? `<div class="pick-list">${list.map((b) => `<button class="pick" data-id="${esc(b.id)}" data-name="${esc(b.name)}" aria-pressed="${sel.businessId === b.id}"><span class="ic">${b.profile_picture_uri ? `<img src="${esc(b.profile_picture_uri)}" alt="">` : ic('briefcase')}</span><span class="meta"><b>${esc(b.name)}</b><small>ID ${esc(b.id)} · ${esc(titleCase(b.verification_status || 'not verified'))}</small></span><span class="check">${ic('check')}</span></button>`).join('')}</div>`
          : `<div class="empty"><b>No business portfolios found</b>Your user doesn't manage any business portfolio, or none was shared during login.</div>`}
        <div class="row" style="margin-top:20px"><a class="muted" href="/auth/facebook?rerequest=1" style="font-size:12px">Missing a portfolio? Update access on Facebook</a><span class="spacer"></span>
        ${list.length ? '' : `<button class="btn ghost" id="skip">Continue without a portfolio</button>`}</div>`;
      $$('.pick', body).forEach((b) => b.onclick = async () => {
        $$('.pick', body).forEach((x) => x.setAttribute('aria-pressed', x === b));
        await saveSelection({ businessId: b.dataset.id, businessName: b.dataset.name });
        toast(`Business portfolio “${esc(b.dataset.name)}” selected`);
        S.setupStep = 2; viewSetup();
      });
      const skip = $('#skip', body); if (skip) skip.onclick = async () => { await saveSelection({ businessId: '', businessName: '' }); S.setupStep = 2; viewSetup(); };
    } catch (e) { body.innerHTML = errBox(e); }
  }

  if (step === 2) {
    caption('STEP 3 · SELECT AD ACCOUNT', 'business_management · ads_read', 'The app loads the ad accounts of the selected business portfolio. The user selects the ad account to report on.');
    try {
      let accounts = [];
      let source = 'GET /me/adaccounts';
      if (sel.businessId) {
        const a = await api(`/api/businesses/${encodeURIComponent(sel.businessId)}/assets`);
        accounts = [...a.ownedAdAccounts.data.map((x) => ({ ...x, rel: 'Owned' })), ...a.clientAdAccounts.data.map((x) => ({ ...x, rel: 'Client' }))];
        source = `GET /${sel.businessId}/owned_ad_accounts + client_ad_accounts`;
      }
      if (!accounts.length) { accounts = (await api('/api/adaccounts')).map((x) => ({ ...x, rel: 'Personal access' })); source = 'GET /me/adaccounts'; }
      body.innerHTML = `<div class="card-head"><div><h2>Select an ad account</h2><p class="sub">Loaded from ${esc(source)}</p></div><div class="row">${perm('business_management')}${perm('ads_read')}</div></div>
        ${accounts.length ? `<div class="pick-list">${accounts.map((a) => `<button class="pick" data-id="${esc(a.id)}" data-name="${esc(a.name)}" data-cur="${esc(a.currency)}" aria-pressed="${sel.adAccountId === a.id}"><span class="ic">${ic('megaphone')}</span><span class="meta"><b>${esc(a.name)}</b><small>${esc(a.id)} · ${esc(a.currency)} · ${esc(a.rel)}</small><div style="margin-top:6px">${accStatus(a.account_status)}</div></span><span class="check">${ic('check')}</span></button>`).join('')}</div>`
          : `<div class="empty"><b>No ad accounts available</b>Share at least one ad account with the app during login.</div>`}
        <div class="row" style="margin-top:20px"><button class="btn ghost" id="back">Back</button></div>`;
      $('#back', body).onclick = () => { S.setupStep = 1; viewSetup(); };
      $$('.pick', body).forEach((b) => b.onclick = async () => {
        $$('.pick', body).forEach((x) => x.setAttribute('aria-pressed', x === b));
        await saveSelection({ adAccountId: b.dataset.id, adAccountName: b.dataset.name, currency: b.dataset.cur });
        toast(`Ad account “${esc(b.dataset.name)}” selected`);
        S.setupStep = 3; viewSetup();
      });
    } catch (e) { body.innerHTML = errBox(e) + `<div class="row" style="margin-top:16px"><button class="btn ghost" id="back">Back</button></div>`; $('#back', body).onclick = () => { S.setupStep = 1; viewSetup(); }; }
  }

  if (step === 3) {
    caption('STEP 4 · SELECT PAGE', 'pages_show_list', 'The app lists the Facebook Pages the user manages. The user selects one of them.');
    try {
      const pages = await api('/api/pages');
      body.innerHTML = `<div class="card-head"><div><h2>Select a Facebook Page</h2><p class="sub">Loaded from GET /me/accounts</p></div>${perm('pages_show_list')}</div>
        ${pages.length ? `<div class="pick-list">${pages.map((p) => `<button class="pick" data-id="${esc(p.id)}" data-name="${esc(p.name)}" aria-pressed="${sel.pageId === p.id}"><span class="ic">${p.picture?.data?.url ? `<img src="${esc(p.picture.data.url)}" alt="">` : ic('flag')}</span><span class="meta"><b>${esc(p.name)}</b><small>${esc(p.category || 'Page')} · ID ${esc(p.id)}</small></span><span class="check">${ic('check')}</span></button>`).join('')}</div>`
          : `<div class="empty"><b>No Pages found</b>Share at least one Page with the app during login.</div>`}
        <div class="row" style="margin-top:20px"><button class="btn ghost" id="back">Back</button><span class="spacer"></span><button class="btn" id="finish" ${sel.pageId || !pages.length ? '' : 'disabled'}>Open dashboard ${ic('arrow')}</button></div>`;
      $('#back', body).onclick = () => { S.setupStep = 2; viewSetup(); };
      $('#finish', body).onclick = () => { S.setupStep = 1; location.hash = '#/overview'; };
      $$('.pick', body).forEach((b) => b.onclick = async () => {
        $$('.pick', body).forEach((x) => x.setAttribute('aria-pressed', x === b));
        await saveSelection({ pageId: b.dataset.id, pageName: b.dataset.name });
        toast(`Page “${esc(b.dataset.name)}” selected`);
        $('#finish', body).disabled = false;
        $$('.step')[2].querySelector('span:last-child').innerHTML = `<b style="display:block;font-size:12.5px;color:var(--ink)">Facebook Page</b>${esc(b.dataset.name)}`;
      });
    } catch (e) { body.innerHTML = errBox(e) + `<div class="row" style="margin-top:16px"><button class="btn ghost" id="back">Back</button><span class="spacer"></span><a class="btn" href="#/overview">Skip</a></div>`; $('#back', body).onclick = () => { S.setupStep = 2; viewSetup(); }; }
  }
}

// ---------------------------------------------------------------- overview (ads_read)
async function viewOverview() {
  const el = shell('overview', 'Overview');
  const sel = S.me.selection || {};
  if (!sel.adAccountId) return needAccount(el);
  caption('STEP 5 · VIEW REPORTS', 'ads_read', 'Performance metrics for the selected ad account are loaded from the Marketing API Insights endpoint and shown on the dashboard.');
  el.innerHTML = `
    <div class="head"><div><span class="eyebrow">Ad account performance</span><h1>Hello, ${esc((S.me.user?.name || '').split(' ')[0])}.</h1><p>${esc(sel.adAccountName)} · ${presetLabel()}</p></div>
      <div class="tools">${perm('ads_read')}${presetSelect()}<button class="btn ghost sm" id="refresh">${ic('refresh')}Refresh</button><a class="btn sm" href="#/campaigns">Manage campaigns ${ic('arrow')}</a></div></div>
    <div id="kpis">${skel(110)}</div>
    <div class="grid g2" style="margin-top:20px"><section class="card" id="chart-card">${skel(260)}</section><section class="hl" id="acct">${skel(220)}</section></div>
    <section class="card" style="margin-top:20px" id="top">${skel(180)}</section>`;
  bindPreset(el, viewOverview);
  $('#refresh', el).onclick = viewOverview;

  const [ov, camps] = await Promise.allSettled([
    api(`/api/adaccounts/${encodeURIComponent(sel.adAccountId)}/overview?preset=${S.preset}`),
    api(`/api/adaccounts/${encodeURIComponent(sel.adAccountId)}/campaigns?preset=${S.preset}`),
  ]);
  if (ov.status === 'rejected') { $('#kpis', el).innerHTML = errBox(ov.reason); $('#chart-card', el).innerHTML = ''; $('#acct', el).innerHTML = ''; }
  else {
    const { account, totals, daily } = ov.value;
    const c = account.currency || cur();
    if (c !== sel.currency) S.me.selection.currency = c;
    const t = totals || {};
    const k = (label, icon, value, sub) => `<div class="kpi"><div class="k">${label}${icon.startsWith('3d:') ? obj(icon.slice(3), 34) : ic(icon)}</div><strong>${value}</strong><small>${sub}</small></div>`;
    $('#kpis', el).innerHTML = `<div class="kpis k4">
      ${k('Amount spent', '3d:chart', money(t.spend, c), presetLabel())}
      ${k('Impressions', '3d:swatch', num(t.impressions), 'Times ads were on screen')}
      ${k('Reach', '3d:people', num(t.reach), 'Accounts reached')}
      ${k('Link & other clicks', '3d:check', num(t.clicks), 'All clicks')}
      ${k('CTR', 'percent', pct(t.ctr), 'Click-through rate')}
      ${k('CPC', 'tag', t.cpc ? money(t.cpc, c) : '—', 'Cost per click')}
      ${k('CPM', 'tag', t.cpm ? money(t.cpm, c) : '—', 'Cost per 1,000 impressions')}
      ${k('Frequency', 'refresh', t.frequency ? Number(t.frequency).toFixed(2) : '—', 'Avg. times seen')}
    </div>${!totals ? `<div class="alert info" style="margin-top:-6px">${ic('info')}<span>No delivery in this period. Choose a longer date range or another ad account.</span></div>` : ''}`;

    $('#chart-card', el).innerHTML = `<div class="card-head"><div><h2>Daily performance</h2><p class="sub">GET /${esc(account.id)}/insights · time_increment=1</p></div>
      <div class="row"><label for="metric" class="sr">Metric</label><select id="metric" class="sel"><option value="spend">Amount spent</option><option value="impressions">Impressions</option><option value="clicks">Clicks</option><option value="reach">Reach</option></select></div></div><div class="chart" id="chart"></div>`;
    const draw = () => drawChart($('#chart', el), daily, $('#metric', el).value, c);
    $('#metric', el).onchange = draw; draw();

    $('#acct', el).innerHTML = `${obj('chart', 120, 'position:absolute;right:-18px;top:-14px;transform:rotate(-12deg);opacity:.75')}<span class="eyebrow" style="color:#5F7FB8">Selected ad account</span><h2>${esc(account.name)}</h2>
      <ul class="stat-list">
        <li><span>Account ID</span><b class="mono">${esc(account.id)}</b></li>
        <li><span>Status</span>${accStatus(account.account_status)}</li>
        <li><span>Currency</span><b>${esc(account.currency)}</b></li>
        <li><span>Time zone</span><b>${esc(account.timezone_name)}</b></li>
        <li><span>Lifetime spend</span><b>${money(minor(account.amount_spent, c), c)}</b></li>
        <li><span>Business</span><b>${esc(account.business?.name || '—')}</b></li>
      </ul>
      <a class="btn ghost sm" style="margin-top:14px" target="_blank" rel="noopener" href="https://adsmanager.facebook.com/adsmanager/manage/campaigns?act=${esc(account.account_id)}">Open in Ads Manager ${ic('ext')}</a>`;
  }
  if (camps.status === 'rejected') $('#top', el).innerHTML = errBox(camps.reason);
  else {
    const list = [...camps.value].sort((a, b) => Number(b.insights?.data?.[0]?.spend || 0) - Number(a.insights?.data?.[0]?.spend || 0)).slice(0, 6);
    $('#top', el).innerHTML = `<div class="card-head"><div><h2>Top campaigns <span class="chip grey" style="margin-left:6px">${camps.value.length}</span></h2><p class="sub">Sorted by amount spent · ${presetLabel()}</p></div><a href="#/campaigns" style="font-size:12px;text-decoration:none">View all campaigns ↗</a></div>
      ${list.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Campaign</th><th>Delivery</th><th class="num">Amount spent</th><th class="num">Impressions</th><th class="num">Clicks</th><th class="num">CTR</th></tr></thead><tbody>
      ${list.map((x) => { const i = x.insights?.data?.[0] || {}; return `<tr><td class="nm"><b>${esc(x.name)}</b><small>${esc(titleCase(x.objective))}</small></td><td>${deliveryChip(x.effective_status)}</td><td class="num">${money(i.spend)}</td><td class="num">${num(i.impressions)}</td><td class="num">${num(i.clicks)}</td><td class="num">${pct(i.ctr)}</td></tr>`; }).join('')}
      </tbody></table></div>` : `<div class="empty"><b>No campaigns yet</b>This ad account has no campaigns.</div>`}`;
  }
}

function drawChart(box, daily, metric, c) {
  if (!daily.length) { box.innerHTML = `<div class="empty"><b>No daily data</b>No delivery in the selected period.</div>`; return; }
  const W = Math.max(box.clientWidth, 320), H = 240, pl = 56, pr = 8, pt = 14, pb = 28;
  const vals = daily.map((d) => Number(d[metric] || 0));
  const max = Math.max(...vals, 1);
  const nice = (() => { const p = Math.pow(10, Math.floor(Math.log10(max))); return Math.ceil(max / p) * p; })();
  const bw = (W - pl - pr) / vals.length;
  const fmt = (v) => (metric === 'spend' ? money(v, c) : num(v));
  const fmtAxis = (v) => (metric === 'spend' ? compact(v) : compact(v));
  const y = (v) => pt + (H - pt - pb) * (1 - v / nice);
  const labelEvery = Math.ceil(vals.length / 10);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily ${metric} chart">`;
  for (let i = 0; i <= 4; i++) { const v = (nice / 4) * i; s += `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" stroke="#F0F2F6"/><text x="${pl - 10}" y="${y(v) + 4}" text-anchor="end" font-size="10" fill="#A9B0BB">${fmtAxis(v)}</text>`; }
  vals.forEach((v, i) => {
    const x = pl + i * bw + bw * 0.18, w = Math.max(bw * 0.64, 2), last = i === vals.length - 1;
    s += `<rect data-i="${i}" x="${x}" y="${y(v)}" width="${w}" height="${Math.max(H - pb - y(v), v > 0 ? 2 : 0)}" rx="${Math.min(5, w / 2)}" fill="${last ? '#0866FF' : '#CFE0FD'}"/>`;
    s += `<rect data-i="${i}" x="${pl + i * bw}" y="${pt}" width="${bw}" height="${H - pt - pb}" fill="transparent"/>`;
    if (i % labelEvery === 0) s += `<text x="${pl + i * bw + bw / 2}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#9CA3AF">${new Date(daily[i].date_start + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</text>`;
  });
  s += '</svg><div class="tip"></div>';
  box.innerHTML = s;
  const tip = $('.tip', box);
  box.onmousemove = (e) => {
    const r = e.target.closest('rect[data-i]');
    if (!r) { tip.style.opacity = 0; return; }
    const i = +r.dataset.i, bb = box.getBoundingClientRect();
    tip.innerHTML = `<b>${fmt(vals[i])}</b><br>${date(daily[i].date_start)}`;
    tip.style.left = (pl + i * bw + bw / 2) * (bb.width / W) + 'px';
    tip.style.top = y(vals[i]) * (bb.height / H) + 'px';
    tip.style.opacity = 1;
  };
  box.onmouseleave = () => { tip.style.opacity = 0; };
}

// ---------------------------------------------------------------- campaigns (ads_read + ads_management)
async function viewCampaigns() {
  const el = shell('campaigns', 'Campaigns');
  const sel = S.me.selection || {};
  if (!sel.adAccountId) return needAccount(el);
  caption('STEP 6 · MANAGE CAMPAIGNS', 'ads_read · ads_management', 'Campaigns are read with ads_read. The Delivery switch pauses or activates a campaign on Meta using ads_management.');
  el.innerHTML = `
    <div class="head"><div><span class="eyebrow">Campaign management</span><h1>Campaigns</h1><p>${esc(sel.adAccountName)} · ${presetLabel()}</p></div>
      <div class="tools">${perm('ads_read')}${perm('ads_management')}${presetSelect()}<button class="btn ghost sm" id="refresh">${ic('refresh')}Refresh</button></div></div>
    <section class="card" id="list">${skel(320)}</section>`;
  bindPreset(el, viewCampaigns);
  $('#refresh', el).onclick = viewCampaigns;
  const box = $('#list', el);
  const accNum = String(sel.adAccountId).replace('act_', '');
  let list;
  try { list = await api(`/api/adaccounts/${encodeURIComponent(sel.adAccountId)}/campaigns?preset=${S.preset}`); }
  catch (e) { box.innerHTML = errBox(e); return; }

  const renderList = () => {
    const f = S.campaignFilter;
    const shown = list.filter((x) => f === 'all' || (f === 'active' ? x.status === 'ACTIVE' : x.status === 'PAUSED'));
    const tab = (k, l, n) => `<button role="tab" aria-selected="${f === k}" data-f="${k}" style="font-size:12px;padding:8px 12px;border:0;border-radius:7px;background:${f === k ? '#fff' : 'transparent'};color:${f === k ? '#1F416F' : '#8A93A3'};box-shadow:${f === k ? '0 2px 5px rgba(37,55,89,.06)' : 'none'}">${l} <span style="opacity:.6">${n}</span></button>`;
    box.innerHTML = `<div class="card-head"><div role="tablist" style="display:flex;gap:4px;background:#E9EDF4;padding:4px;border-radius:10px">
        ${tab('all', 'All', list.length)}${tab('active', 'Active', list.filter((x) => x.status === 'ACTIVE').length)}${tab('paused', 'Paused', list.filter((x) => x.status === 'PAUSED').length)}</div>
        <p class="sub" style="margin:0">GET /${esc(sel.adAccountId)}/campaigns · changes are sent with POST /{campaign-id}</p></div>
      ${shown.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Delivery</th><th>Campaign</th><th>Status on Meta</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Impr.</th><th class="num">Clicks</th><th class="num">CTR</th><th class="num">CPC</th><th></th></tr></thead><tbody>
      ${shown.map((x) => { const i = x.insights?.data?.[0] || {}; const on = x.status === 'ACTIVE'; const editable = x.status !== 'ARCHIVED' && x.status !== 'DELETED';
        return `<tr data-id="${esc(x.id)}">
          <td><button class="switch" role="switch" aria-checked="${on}" aria-label="${on ? 'Pause' : 'Activate'} campaign ${esc(x.name)}" data-toggle="${esc(x.id)}" ${editable ? '' : 'disabled'}><span></span></button></td>
          <td class="nm"><b>${esc(x.name)}</b><small>${esc(titleCase(x.objective))} · ID ${esc(x.id)}</small></td>
          <td>${deliveryChip(x.effective_status)}<div class="muted" style="font-size:10.5px;margin-top:4px">${dateTime(x.updated_time)}</div></td>
          <td class="num">${x.daily_budget ? `${money(minor(x.daily_budget))}<small class="muted"> /day</small>` : x.lifetime_budget ? `${money(minor(x.lifetime_budget))}<small class="muted"> lifetime</small>` : '<small class="muted">Ad set level</small>'}
            ${x.daily_budget && editable ? `<button class="btn ghost sm" style="margin-left:8px;min-height:30px;padding:4px 8px" data-budget="${esc(x.id)}" aria-label="Edit daily budget">${ic('pencil')}</button>` : ''}</td>
          <td class="num">${money(i.spend)}</td><td class="num">${num(i.impressions)}</td><td class="num">${num(i.clicks)}</td><td class="num">${pct(i.ctr)}</td><td class="num">${i.cpc ? money(i.cpc) : '—'}</td>
          <td><div class="row-actions"><button class="btn ghost sm" data-adsets="${esc(x.id)}">Ad sets &amp; ads</button><a class="btn ghost sm" target="_blank" rel="noopener" title="Confirm in Meta Ads Manager" href="https://adsmanager.facebook.com/adsmanager/manage/campaigns?act=${esc(accNum)}&selected_campaign_ids=${esc(x.id)}">Ads Manager ${ic('ext')}</a></div></td>
        </tr>`; }).join('')}
      </tbody></table></div>` : `<div class="empty"><b>No campaigns here</b>${list.length ? 'Try another filter.' : 'This ad account has no campaigns. Create a test campaign in Ads Manager to manage it here.'}</div>`}`;

    $$('[data-f]', box).forEach((b) => b.onclick = () => { S.campaignFilter = b.dataset.f; renderList(); });
    $$('[data-toggle]', box).forEach((b) => b.onclick = () => toggleCampaign(list.find((x) => x.id === b.dataset.toggle), b));
    $$('[data-budget]', box).forEach((b) => b.onclick = () => editBudget(list.find((x) => x.id === b.dataset.budget)));
    $$('[data-adsets]', box).forEach((b) => b.onclick = () => toggleAdsets(b));
  };

  async function toggleCampaign(c, btn) {
    const next = c.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    const ok = await modal({
      title: next === 'PAUSED' ? 'Pause this campaign?' : 'Activate this campaign?',
      body: `<b>${esc(c.name)}</b> will be ${next === 'PAUSED' ? 'paused and stop delivering ads' : 'activated and can start delivering ads'} on Meta. The change is sent to the Marketing API immediately.`,
      confirm: next === 'PAUSED' ? 'Pause campaign' : 'Activate campaign',
    });
    if (!ok) return;
    btn.disabled = true;
    caption('STEP 6 · MANAGE CAMPAIGNS', 'ads_management', `Sending POST /${c.id} status=${next} to the Marketing API…`);
    try {
      const updated = await api(`/api/campaigns/${encodeURIComponent(c.id)}/status`, { method: 'POST', body: { status: next } });
      Object.assign(c, updated);
      toast(`Campaign ${next === 'PAUSED' ? 'paused' : 'activated'} on Meta. Status is now <b>${esc(updated.status)}</b>.`);
      caption('STEP 6 · RESULT', 'ads_management', `Done. Meta now reports the campaign status as ${updated.status}. Click "Ads Manager" to confirm the change in Meta.`);
      renderList();
    } catch (e) { btn.disabled = false; toast(esc(e.message), false); }
  }

  async function editBudget(c) {
    const v = await modal({ title: 'Edit daily budget', body: `Set a new daily budget for <b>${esc(c.name)}</b>. The change is sent to Meta immediately.`, confirm: 'Save budget', input: { label: `Daily budget (${cur()})`, value: minor(c.daily_budget) } });
    if (!v) return;
    try {
      const updated = await api(`/api/campaigns/${encodeURIComponent(c.id)}/budget`, { method: 'POST', body: { daily_budget: toMinor(v) } });
      Object.assign(c, updated);
      toast(`Daily budget updated on Meta to <b>${money(minor(updated.daily_budget))}</b>.`);
      caption('STEP 6 · RESULT', 'ads_management', `Daily budget changed to ${money(minor(updated.daily_budget))} through the Marketing API.`);
      renderList();
    } catch (e) { toast(esc(e.message), false); }
  }

  async function toggleAdsets(btn) {
    const row = btn.closest('tr');
    const next = row.nextElementSibling;
    if (next?.classList.contains('sub')) { next.remove(); return; }
    const tr = document.createElement('tr');
    tr.className = 'sub';
    tr.innerHTML = `<td colspan="10">${skel(40)}</td>`;
    row.after(tr);
    try {
      const cid = encodeURIComponent(btn.dataset.adsets);
      const [sets, adsRes] = await Promise.all([api(`/api/campaigns/${cid}/adsets`), api(`/api/campaigns/${cid}/ads?preset=${S.preset}`).catch((e) => ({ error: e }))]);
      const ads = Array.isArray(adsRes) ? adsRes : [];
      const adsBySet = ads.reduce((m, a) => ((m[a.adset_id] ||= []).push(a), m), {});
      const adRows = (setId) => {
        const list = adsBySet[setId] || [];
        if (!list.length) return `<tr class="ad-row"><td></td><td colspan="6" class="muted" style="font-size:12px">${adsRes.error ? esc(adsRes.error.message) : 'No ads in this ad set.'}</td></tr>`;
        return list.map((a) => { const i = a.insights?.data?.[0] || {}; const c = a.creative || {}; const thumb = c.thumbnail_url || c.image_url;
          return `<tr class="ad-row"><td></td><td><div class="ad-cell"><span class="ad-thumb">${thumb ? `<img src="${esc(thumb)}" alt="">` : ic('megaphone')}</span><span class="nm"><b>${esc(a.name)}</b><small>Ad · ID ${esc(a.id)}${c.title ? ' · ' + esc(c.title) : ''}</small></span></div></td>
            <td>${deliveryChip(a.effective_status)}</td><td class="muted" style="font-size:12px">Ad</td><td class="num">${money(i.spend)}</td><td class="num">${num(i.impressions)} <small class="muted">impr.</small> · ${num(i.clicks)} <small class="muted">clicks</small></td>
            <td class="num"><button class="btn ghost sm" data-preview="${esc(a.id)}" data-name="${esc(a.name)}">${ic('eye')}Preview</button></td></tr>`; }).join('');
      };
      tr.innerHTML = `<td colspan="10" style="padding:8px 10px 16px 24px">${sets.length ? `<table class="tbl"><thead><tr><th>Delivery</th><th>Ad set / ad</th><th>Status on Meta</th><th>Optimization</th><th class="num">Budget · spend</th><th class="num">Results (${esc(presetLabel())})</th><th></th></tr></thead><tbody>
        ${sets.map((s) => { const i = s.insights?.data?.[0] || {}; return `<tr class="set-row"><td><button class="switch" role="switch" aria-checked="${s.status === 'ACTIVE'}" aria-label="Toggle ad set ${esc(s.name)}" data-as="${esc(s.id)}" data-st="${esc(s.status)}"><span></span></button></td><td class="nm"><b>${esc(s.name)}</b><small>Ad set · ID ${esc(s.id)} · ${(adsBySet[s.id] || []).length} ads</small></td><td>${deliveryChip(s.effective_status)}</td><td>${esc(titleCase(s.optimization_goal))}</td><td class="num">${s.daily_budget ? money(minor(s.daily_budget)) + '/day' : s.lifetime_budget ? money(minor(s.lifetime_budget)) : '—'}</td><td class="num">${money(i.spend)} · ${num(i.impressions)} <small class="muted">impr. (30d)</small></td><td></td></tr>${adRows(s.id)}`; }).join('')}
        </tbody></table>` : '<span class="muted">No ad sets in this campaign.</span>'}</td>`;
      $$('[data-preview]', tr).forEach((b) => b.onclick = () => adPreview(b.dataset.preview, b.dataset.name));
      $$('[data-as]', tr).forEach((b) => b.onclick = async () => {
        const nextSt = b.dataset.st === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
        if (!(await modal({ title: nextSt === 'PAUSED' ? 'Pause this ad set?' : 'Activate this ad set?', body: 'The change is sent to Meta immediately.', confirm: nextSt === 'PAUSED' ? 'Pause ad set' : 'Activate ad set' }))) return;
        try {
          const u = await api(`/api/adsets/${encodeURIComponent(b.dataset.as)}/status`, { method: 'POST', body: { status: nextSt } });
          b.dataset.st = u.status; b.setAttribute('aria-checked', u.status === 'ACTIVE');
          b.closest('tr').children[2].innerHTML = deliveryChip(u.effective_status);
          toast(`Ad set ${u.status === 'ACTIVE' ? 'activated' : 'paused'} on Meta.`);
        } catch (e) { toast(esc(e.message), false); }
      });
    } catch (e) { tr.innerHTML = `<td colspan="10">${errBox(e)}</td>`; }
  }

  // Ad preview rendered by Meta (GET /{ad-id}/previews) in a modal with format tabs
  function adPreview(adId, name) {
    const FORMATS = [['MOBILE_FEED_STANDARD', 'Facebook feed'], ['INSTAGRAM_STANDARD', 'Instagram feed'], ['INSTAGRAM_STORY', 'Instagram story'], ['FACEBOOK_STORY_MOBILE', 'Facebook story'], ['INSTAGRAM_REELS', 'Instagram reels'], ['DESKTOP_FEED_STANDARD', 'Desktop feed']];
    caption('STEP 6 · AD PREVIEW', 'ads_read', 'The app requests the ad preview rendered by Meta (GET /{ad-id}/previews) and shows how the ad looks in each placement.');
    const o = document.createElement('div');
    o.className = 'overlay';
    o.innerHTML = `<div class="modal preview-modal" role="dialog" aria-modal="true" aria-labelledby="pv-t">
      <div class="row" style="margin-bottom:12px"><div style="flex:1;min-width:0"><h3 id="pv-t" style="margin:0">Ad preview</h3><p class="muted" style="margin:2px 0 0;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(name)} · GET /${esc(adId)}/previews</p></div>
        <button class="btn ghost sm" data-close aria-label="Close preview">${ic('x')}</button></div>
      <div class="pv-tabs" role="tablist">${FORMATS.map(([f, l], i) => `<button role="tab" aria-selected="${i === 0}" data-f="${f}">${l}</button>`).join('')}</div>
      <div class="pv-frame" id="pv-frame">${skel(420)}</div></div>`;
    const close = () => { o.remove(); document.removeEventListener('keydown', key); };
    const key = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', key);
    o.addEventListener('click', (e) => { if (e.target === o || e.target.closest('[data-close]')) close(); });
    document.body.append(o);
    const load = async (f) => {
      $$('[data-f]', o).forEach((b) => b.setAttribute('aria-selected', b.dataset.f === f));
      const box = $('#pv-frame', o);
      box.innerHTML = skel(420);
      try {
        const p = await api(`/api/ads/${encodeURIComponent(adId)}/preview?format=${f}`);
        box.innerHTML = `<iframe src="${esc(p.src)}" width="${p.width}" height="${p.height}" title="Ad preview" loading="lazy" referrerpolicy="no-referrer"></iframe>`;
      } catch (e) { box.innerHTML = `<div class="empty"><b>Preview not available</b>${esc(e.message)}</div>`; }
    };
    $$('[data-f]', o).forEach((b) => b.onclick = () => load(b.dataset.f));
    load(FORMATS[0][0]);
  }
  renderList();
}

// ---------------------------------------------------------------- pages (pages_show_list + pages_read_engagement)
async function viewPages() {
  const el = shell('pages', 'Pages');
  caption('STEP 7 · PAGE ENGAGEMENT', 'pages_show_list · pages_read_engagement · pages_read_user_content', 'Page list (pages_show_list) · Page details and followers (pages_read_engagement) · recent posts with reactions, comments and shares (pages_read_user_content).');
  el.innerHTML = `<div class="head"><div><span class="eyebrow">Facebook Pages</span><h1>Page engagement</h1><p>Followers and engagement on recent posts of the Pages you manage.</p></div><div class="tools">${perm('pages_show_list')}${perm('pages_read_engagement')}${perm('pages_read_user_content')}<button class="btn ghost sm" id="refresh">${ic('refresh')}Refresh</button></div></div>
    <section class="card" id="plist">${skel(80)}</section><div id="pdetail" style="margin-top:20px"></div>`;
  $('#refresh', el).onclick = viewPages;
  let pages;
  try { pages = await api('/api/pages'); } catch (e) { $('#plist', el).innerHTML = errBox(e); return; }
  const current = S.me.selection?.pageId && pages.find((p) => p.id === S.me.selection.pageId) ? S.me.selection.pageId : pages[0]?.id;
  $('#plist', el).innerHTML = `<div class="card-head"><div><h2>Your Pages <span class="chip grey" style="margin-left:6px">${pages.length}</span></h2><p class="sub">GET /me/accounts</p></div>${perm('pages_show_list')}</div>
    ${pages.length ? `<div class="pick-list">${pages.map((p) => `<button class="pick" data-id="${esc(p.id)}" data-name="${esc(p.name)}" aria-pressed="${p.id === current}"><span class="ic">${p.picture?.data?.url ? `<img src="${esc(p.picture.data.url)}" alt="">` : ic('flag')}</span><span class="meta"><b>${esc(p.name)}</b><small>${esc(p.category || 'Page')}</small></span><span class="check">${ic('check')}</span></button>`).join('')}</div>` : `<div class="empty"><b>No Pages found</b>Share a Page with the app during login.</div>`}`;
  $$('.pick', el).forEach((b) => b.onclick = async () => {
    $$('.pick', el).forEach((x) => x.setAttribute('aria-pressed', x === b));
    await saveSelection({ pageId: b.dataset.id, pageName: b.dataset.name });
    loadPage(b.dataset.id);
  });
  if (current) loadPage(current);

  async function loadPage(id) {
    const d = $('#pdetail', el);
    d.innerHTML = skel(300);
    const [info, posts] = await Promise.allSettled([api(`/api/pages/${encodeURIComponent(id)}`), api(`/api/pages/${encodeURIComponent(id)}/posts`)]);
    if (info.status === 'rejected') { d.innerHTML = errBox(info.reason); return; }
    const p = info.value;
    const pl = posts.status === 'fulfilled' ? posts.value.data : [];
    const postsNote = posts.status === 'fulfilled' && posts.value.unavailable;
    const tot = pl.reduce((a, x) => ({ r: a.r + (x.reactions?.summary?.total_count || 0), c: a.c + (x.comments?.summary?.total_count || 0), s: a.s + (x.shares?.count || 0) }), { r: 0, c: 0, s: 0 });
    d.innerHTML = `
      <div class="page-hero"><div class="cover" style="${p.cover?.source ? `background-image:url('${esc(p.cover.source)}')` : ''}"></div>
        <div class="body"><span class="pic">${p.picture?.data?.url ? `<img src="${esc(p.picture.data.url)}" alt="">` : ''}</span>
          <div style="flex:1;min-width:200px;padding-top:12px"><h2>${esc(p.name)}</h2><p class="muted" style="margin:4px 0 0;font-size:12.5px">${esc(p.category || '')}${p.about ? ' · ' + esc(p.about) : ''}</p></div>
          <div class="row">${perm('pages_read_engagement')}${p.link ? `<a class="btn ghost sm" target="_blank" rel="noopener" href="${esc(p.link)}">View on Facebook ${ic('ext')}</a>` : ''}</div></div></div>
      <div class="kpis" style="margin-top:20px">
        <div class="kpi"><div class="k">Followers${ic('users')}</div><strong>${num(p.followers_count)}</strong><small>followers_count</small></div>
        <div class="kpi"><div class="k">Page likes${ic('heart')}</div><strong>${num(p.fan_count)}</strong><small>fan_count</small></div>
        <div class="kpi"><div class="k">Reactions${ic('heart')}</div><strong>${num(tot.r)}</strong><small>Last ${pl.length} posts</small></div>
        <div class="kpi"><div class="k">Comments${ic('chat')}</div><strong>${num(tot.c)}</strong><small>Last ${pl.length} posts</small></div>
        <div class="kpi"><div class="k">Shares${ic('share')}</div><strong>${num(tot.s)}</strong><small>Last ${pl.length} posts</small></div>
      </div>
      <div class="card-head" style="margin-top:8px"><div><h2 style="font-size:15px">Recent posts ${perm('pages_read_user_content')}</h2><p class="sub">GET /${esc(p.id)}/published_posts · reactions, comments and shares</p></div></div>
      ${posts.status === 'rejected' ? errBox(posts.reason) : postsNote ? `<div class="alert info">${ic('info')}<span>Recent posts need the pages_read_user_content permission. Use “Update access on Facebook” in Settings to grant it.</span></div>` : pl.length ? `<div class="posts">${pl.map((x) => `<article class="post">${x.full_picture ? `<div class="img" style="background-image:url('${esc(x.full_picture)}')"></div>` : ''}<time datetime="${esc(x.created_time)}">${date(x.created_time)}</time><div class="txt">${esc(x.message || '(No text)')}</div>
          <div class="eng"><span title="Reactions">${ic('heart')}${num(x.reactions?.summary?.total_count)}</span><span title="Comments">${ic('chat')}${num(x.comments?.summary?.total_count)}</span><span title="Shares">${ic('share')}${num(x.shares?.count)}</span><span class="spacer"></span>${x.permalink_url ? `<a href="${esc(x.permalink_url)}" target="_blank" rel="noopener" style="font-size:11.5px;text-decoration:none">Open ↗</a>` : ''}</div></article>`).join('')}</div>` : `<div class="card empty"><b>No posts yet</b>This Page has no published posts.</div>`}`;
  }
}

// ---------------------------------------------------------------- business assets (business_management)
async function viewBusiness() {
  const el = shell('business', 'Business assets');
  caption('STEP 8 · BUSINESS ASSETS', 'business_management', 'The app reads the selected business portfolio and lists the ad accounts and Pages it owns or manages for clients.');
  el.innerHTML = `<div class="head"><div><span class="eyebrow">Business portfolio</span><h1>Business assets</h1><p>Ad accounts and Pages connected to your business portfolios.</p></div><div class="tools">${perm('business_management')}<button class="btn ghost sm" id="refresh">${ic('refresh')}Refresh</button></div></div>
    <section class="card" id="blist">${skel(80)}</section><div id="bdetail" style="margin-top:20px"></div>`;
  $('#refresh', el).onclick = viewBusiness;
  let list;
  try { list = await api('/api/businesses'); } catch (e) { $('#blist', el).innerHTML = errBox(e); return; }
  const current = list.find((b) => b.id === S.me.selection?.businessId) ? S.me.selection.businessId : list[0]?.id;
  $('#blist', el).innerHTML = `<div class="card-head"><div><h2>Business portfolios <span class="chip grey" style="margin-left:6px">${list.length}</span></h2><p class="sub">GET /me/businesses</p></div></div>
    ${list.length ? `<div class="pick-list">${list.map((b) => `<button class="pick" data-id="${esc(b.id)}" data-name="${esc(b.name)}" aria-pressed="${b.id === current}"><span class="ic">${b.profile_picture_uri ? `<img src="${esc(b.profile_picture_uri)}" alt="">` : ic('briefcase')}</span><span class="meta"><b>${esc(b.name)}</b><small>ID ${esc(b.id)}</small></span><span class="check">${ic('check')}</span></button>`).join('')}</div>` : `<div class="empty"><b>No business portfolios</b>None was shared with the app.</div>`}`;
  $$('.pick', el).forEach((b) => b.onclick = async () => {
    $$('.pick', el).forEach((x) => x.setAttribute('aria-pressed', x === b));
    await saveSelection({ businessId: b.dataset.id, businessName: b.dataset.name });
    load(b.dataset.id);
  });
  if (current) load(current);

  async function load(id) {
    const d = $('#bdetail', el);
    d.innerHTML = skel(260);
    try {
      const a = await api(`/api/businesses/${encodeURIComponent(id)}/assets`);
      const b = a.business;
      const accs = [...a.ownedAdAccounts.data.map((x) => ({ ...x, rel: 'Owned' })), ...a.clientAdAccounts.data.map((x) => ({ ...x, rel: 'Client' }))];
      const selId = S.me.selection?.adAccountId;
      d.innerHTML = `<div class="grid g2">
        <section class="card"><div class="card-head"><div><h2>Ad accounts <span class="chip grey" style="margin-left:6px">${accs.length}</span></h2><p class="sub">GET /${esc(b.id)}/owned_ad_accounts · /client_ad_accounts</p></div>${perm('business_management')}</div>
          ${accs.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ad account</th><th>Access</th><th>Status</th><th>Currency</th><th class="num">Lifetime spend</th><th></th></tr></thead><tbody>
          ${accs.map((x) => `<tr><td class="nm"><b>${esc(x.name)}</b><small>${esc(x.id)}</small></td><td>${esc(x.rel)}</td><td>${accStatus(x.account_status)}</td><td>${esc(x.currency)}</td><td class="num">${money(minor(x.amount_spent, x.currency), x.currency)}</td>
            <td>${selId === x.id ? '<span class="chip blue"><i></i>In use</span>' : `<button class="btn ghost sm" data-use="${esc(x.id)}" data-name="${esc(x.name)}" data-cur="${esc(x.currency)}">Use this account</button>`}</td></tr>`).join('')}
          </tbody></table></div>` : `<div class="empty"><b>No ad accounts</b>${esc(a.ownedAdAccounts.error || a.clientAdAccounts.error || 'This portfolio has no ad accounts shared with the app.')}</div>`}
        </section>
        <section class="hl">${obj('folder', 120, 'position:absolute;right:-18px;top:-14px;transform:rotate(-12deg);opacity:.75')}<span class="eyebrow" style="color:#5F7FB8">Business portfolio</span><h2>${esc(b.name)}</h2>
          <ul class="stat-list"><li><span>Business ID</span><b class="mono">${esc(b.id)}</b></li><li><span>Verification</span><b>${esc(titleCase(b.verification_status || 'not verified'))}</b></li><li><span>Created</span><b>${date(b.created_time)}</b></li><li><span>Primary Page</span><b>${esc(b.primary_page?.name || '—')}</b></li><li><span>Owned Pages</span><b>${a.ownedPages.data.length}</b></li></ul>
          <a class="btn ghost sm" style="margin-top:14px" target="_blank" rel="noopener" href="https://business.facebook.com/settings/?business_id=${esc(b.id)}">Open Business Settings ${ic('ext')}</a></section>
      </div>
      <section class="card" style="margin-top:20px"><div class="card-head"><div><h2>Pages owned by this portfolio <span class="chip grey" style="margin-left:6px">${a.ownedPages.data.length}</span></h2><p class="sub">GET /${esc(b.id)}/owned_pages</p></div></div>
        ${a.ownedPages.data.length ? `<div class="pick-list">${a.ownedPages.data.map((p) => `<div class="pick" style="cursor:default"><span class="ic">${p.picture?.data?.url ? `<img src="${esc(p.picture.data.url)}" alt="">` : ic('flag')}</span><span class="meta"><b>${esc(p.name)}</b><small>${esc(p.category || 'Page')} · ID ${esc(p.id)}</small></span></div>`).join('')}</div>` : `<div class="empty"><b>No Pages</b>${esc(a.ownedPages.error || 'This portfolio owns no Pages shared with the app.')}</div>`}
      </section>`;
      $$('[data-use]', d).forEach((btn) => btn.onclick = async () => {
        await saveSelection({ adAccountId: btn.dataset.use, adAccountName: btn.dataset.name, currency: btn.dataset.cur, businessId: b.id, businessName: b.name });
        toast(`Now reporting on “${esc(btn.dataset.name)}”`);
        location.hash = '#/campaigns';
      });
    } catch (e) { d.innerHTML = errBox(e); }
  }
}

// ---------------------------------------------------------------- API health
async function viewHealth() {
  const el = shell('health', 'API health');
  caption('', 'Marketing API', 'Every Graph and Marketing API call is logged with endpoint, status, error code and fbtrace_id (never tokens) to keep the error rate low.');
  el.innerHTML = `<div class="head"><div><span class="eyebrow">Reliability</span><h1>API health</h1><p>Graph and Marketing API calls made by this server. Tokens are never logged.</p></div><div class="tools"><button class="btn ghost sm" id="refresh">${ic('refresh')}Refresh</button></div></div><div id="h">${skel(300)}</div>`;
  $('#refresh', el).onclick = viewHealth;
  const h = await api('/api/health');
  const max = Math.max(...h.days.map((d) => d.total), 1);
  const rateColor = h.last500.errorRate <= 5 ? 'green' : h.last500.errorRate <= 15 ? 'amber' : 'red';
  $('#h', el).innerHTML = `
    <div class="kpis">
      <div class="kpi"><div class="k">Calls · last 15 days${ic('pulse')}</div><strong>${num(h.total15d)}</strong><small>${num(h.success15d)} successful</small></div>
      <div class="kpi"><div class="k">Success rate · last 500${ic('check')}</div><strong>${h.last500.total ? (100 - h.last500.errorRate).toFixed(1) + '%' : '—'}</strong><small>${num(h.last500.ok)} of ${num(h.last500.total)} calls</small></div>
      <div class="kpi"><div class="k">Error rate · last 500${ic('info')}</div><strong>${h.last500.errorRate}%</strong><small><span class="chip ${rateColor}"><i></i>${rateColor === 'green' ? 'Healthy' : rateColor === 'amber' ? 'Watch' : 'Too high'}</span></small></div>
      <div class="kpi"><div class="k">Endpoints used${ic('link')}</div><strong>${h.endpoints.length}</strong><small>Last 15 days</small></div>
    </div>
    <div class="grid g2">
      <section class="card"><div class="card-head"><div><h2>Daily volume</h2><p class="sub">Successful vs failed calls per day</p></div><div class="legend"><span><i style="background:#CFE0FD"></i>Calls</span><span><i style="background:var(--red-dot)"></i>Errors</span></div></div>
        <div style="display:flex;gap:6px;align-items:flex-end;height:150px">${h.days.map((d) => `<div title="${d.day}: ${d.total} calls, ${d.errors} errors" style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%"><i style="display:block;height:${((d.total - d.errors) / max) * 100}%;background:#CFE0FD;border-radius:4px 4px 0 0;min-height:${d.total ? 2 : 0}px"></i><i style="display:block;height:${(d.errors / max) * 100}%;background:var(--red-dot)"></i></div>`).join('')}</div>
        <div style="display:flex;justify-content:space-between;font-size:10px;color:#9CA3AF;margin-top:8px"><span>${h.days[0].day}</span><span>${h.days[h.days.length - 1].day}</span></div></section>
      <section class="card"><div class="card-head"><div><h2>Errors by cause</h2><p class="sub">Grouped by code, subcode and endpoint · last 500 calls</p></div></div>
        ${h.errorGroups.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Code</th><th>Endpoint</th><th class="num">Count</th></tr></thead><tbody>${h.errorGroups.slice(0, 8).map((g) => `<tr><td><b class="mono">${esc(g.code)}${g.subcode ? '/' + esc(g.subcode) : ''}</b></td><td class="nm"><b class="mono" style="font-weight:500">${esc(g.endpoint)}</b><small title="${esc(g.message)}">${esc(String(g.message || '').slice(0, 70))}</small></td><td class="num">${g.count}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty"><b>No errors</b>All recent calls succeeded.</div>`}</section>
    </div>
    <section class="card" style="margin-top:20px"><div class="card-head"><div><h2>Endpoints</h2><p class="sub">Last 15 days</p></div></div>
      ${h.endpoints.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Endpoint</th><th>Permission</th><th class="num">Calls</th><th class="num">Errors</th><th class="num">Avg. latency</th></tr></thead><tbody>${h.endpoints.map((e) => `<tr><td class="mono">${esc(e.endpoint)}</td><td>${e.permission ? perm(e.permission) : ''}</td><td class="num">${num(e.total)}</td><td class="num">${num(e.errors)}</td><td class="num">${num(e.avgMs)} ms</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty"><b>No calls yet</b></div>'}</section>
    <section class="card" style="margin-top:20px"><div class="card-head"><div><h2>Recent calls</h2><p class="sub">Latest 60</p></div></div>
      ${h.recent.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Time</th><th>Request</th><th>HTTP</th><th>Result</th><th>fbtrace_id</th><th class="num">ms</th></tr></thead><tbody>${h.recent.map((c) => `<tr><td>${dateTime(c.ts)}</td><td class="mono">${esc(c.method)} ${esc(c.endpoint)}</td><td>${esc(c.status)}</td><td>${c.ok ? '<span class="chip green"><i></i>OK</span>' : `<span class="chip red" title="${esc(c.message)}"><i></i>Error ${esc(c.code)}${c.subcode ? '/' + esc(c.subcode) : ''}</span>`}</td><td class="mono">${esc(c.fbtrace_id || '—')}</td><td class="num">${num(c.ms)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty"><b>No calls yet</b></div>'}</section>`;
}

// ---------------------------------------------------------------- settings
async function viewSettings() {
  const el = shell('settings', 'Settings');
  const u = S.me.user || {};
  caption('', 'Account', 'The user can see the granted permissions, disconnect, or delete all stored data at any time.');
  el.innerHTML = `<div class="head"><div><span class="eyebrow">Account</span><h1>Settings</h1><p>Your Meta connection, permissions and data.</p></div></div>
    <div class="grid g2">
      <section class="card"><div class="card-head"><div style="display:flex;gap:12px;align-items:center">${obj('gear', 40)}<div><h2>Granted permissions</h2><p class="sub">GET /me/permissions</p></div></div><a class="btn ghost sm" href="/auth/facebook?rerequest=1">${ic('refresh')}Update access on Facebook</a></div><div id="perms">${skel(160)}</div></section>
      <section class="card"><div class="card-head"><div><h2>Meta connection</h2></div><span class="chip ${S.me.connected ? 'green' : 'red'}"><i></i>${S.me.connected ? 'Connected' : 'Disconnected'}</span></div>
        <div class="row" style="margin-bottom:16px"><span class="avatar" style="width:48px;height:48px">${u.picture ? `<img src="${esc(u.picture)}" alt="">` : initials(u.name)}</span><div><b>${esc(u.name)}</b><div class="muted mono">Meta user ID ${esc(u.id)}</div></div></div>
        <dl class="kv"><dt>Connected</dt><dd>${dateTime(u.connectedAt)}</dd><dt>Token expires</dt><dd>${u.tokenExpiresAt ? dateTime(u.tokenExpiresAt) : 'Does not expire / managed by Meta'}</dd><dt>Login method</dt><dd>${S.me.usesLoginForBusiness ? 'Facebook Login for Business' : 'Facebook Login'}</dd><dt>Graph API</dt><dd>${esc(S.me.graphVersion)}</dd></dl>
        <div class="row" style="margin-top:20px"><button class="btn ghost" id="logout">${ic('logout')}Log out</button><button class="btn danger" id="delete">${ic('trash')}Disconnect and delete my data</button></div>
      </section>
    </div>
    <section class="card" style="margin-top:20px"><div class="row"><div style="flex:1;min-width:240px"><h2>Review captions</h2><p class="sub">Shows an English caption at the bottom of each screen describing the step and the permission in use. Useful for recording the App Review screencast.</p></div><button class="switch" role="switch" id="rev" aria-checked="${S.review}" aria-label="Review captions"><span></span></button></div></section>
    <p style="font-size:12px;margin-top:18px" class="muted"><a href="/privacy">Privacy Policy</a> · <a href="/terms">Terms of Service</a> · <a href="/data-deletion">Data Deletion Instructions</a></p>`;
  $('#rev', el).onclick = (e) => { S.review = !S.review; ls.set('review', S.review); e.currentTarget.setAttribute('aria-checked', S.review); viewSettings(); };
  $('#logout', el).onclick = async () => { await fetch('/auth/logout', { method: 'POST' }); S.me = await (await fetch('/api/me')).json(); location.hash = ''; route(); };
  $('#delete', el).onclick = async () => {
    if (!(await modal({ title: 'Disconnect and delete data?', body: 'This revokes Wosch Software ADS permissions on Meta and permanently deletes your stored tokens and selections. This cannot be undone.', confirm: 'Delete my data', danger: true }))) return;
    try { await api('/api/account/delete', { method: 'POST' }); } catch {}
    S.me = await (await fetch('/api/me')).json(); location.hash = ''; route();
    toast('Disconnected. Your data was deleted.');
  };
  try {
    const perms = await api('/api/permissions');
    const want = S.me.scopes;
    const rows = [...new Set([...want, ...perms.map((p) => p.permission)])].map((p) => ({ p, st: perms.find((x) => x.permission === p)?.status || 'not granted' }));
    $('#perms', el).innerHTML = `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Permission</th><th>Status</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${perm(r.p)}</td><td><span class="chip ${r.st === 'granted' ? 'green' : r.st === 'declined' ? 'red' : 'grey'}"><i></i>${esc(titleCase(r.st))}</span></td></tr>`).join('')}</tbody></table></div>`;
  } catch (e) { $('#perms', el).innerHTML = errBox(e); }
}

// ---------------------------------------------------------------- router
const ROUTES = { setup: viewSetup, overview: viewOverview, campaigns: viewCampaigns, pages: viewPages, business: viewBusiness, health: viewHealth, settings: viewSettings };
function route() {
  if (!S.me.connected) {
    if (location.hash && location.hash !== '#/') history.replaceState(null, '', location.pathname + location.search);
    return landing();
  }
  if (location.search.includes('error=')) history.replaceState(null, '', location.pathname + location.hash);
  const key = (location.hash.replace(/^#\//, '') || '').split('?')[0];
  const sel = S.me.selection || {};
  const fallback = sel.adAccountId ? 'overview' : 'setup';
  const fn = ROUTES[key] || ROUTES[fallback];
  if (!ROUTES[key]) history.replaceState(null, '', '#/' + fallback);
  window.scrollTo(0, 0);
  fn().catch((e) => { const v = $('#view'); if (v) v.innerHTML = errBox(e); });
}
window.addEventListener('hashchange', route);
(async () => {
  S.me = await (await fetch('/api/me')).json();
  route();
})();
