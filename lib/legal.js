// Privacy Policy, Terms of Service and Data Deletion pages (URLs required in App settings > Basic).
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const CONTACT = process.env.CONTACT_EMAIL || 'admin@woschsoftware.com';
const UPDATED = 'November 23, 2026';

const pages = {
  privacy: (ctx) => ({
    title: 'Privacy Policy',
    body: `
<p>Wosch Software ADS ("the App") is operated by Wosch Software. This policy explains what data the App accesses through Meta Platforms, how it is used and how you can delete it.</p>
<h2>Data we access</h2>
<p>When you choose <b>Continue with Facebook</b> and grant access, the App receives a Meta access token and, only for the assets you authorize, reads:</p>
<ul>
<li><b>Profile</b> (public_profile): your name and profile picture, to show who is connected.</li>
<li><b>Business portfolios</b> (business_management): the portfolios you manage and their ad accounts and Pages, so you can pick which assets to work with.</li>
<li><b>Ad accounts, campaigns and performance metrics</b> (ads_read): campaign names, status, budgets and insights such as spend, impressions, reach, clicks, CTR and CPC.</li>
<li><b>Campaign management</b> (ads_management): only when you click an action in the App (pause/activate a campaign or ad set, change a daily budget) the App sends that change to Meta.</li>
<li><b>Pages</b> (pages_show_list, pages_read_engagement, pages_read_user_content): the list of Pages you manage, Page details (name, category, followers) and recent Page posts with reaction, comment and share counts. We only display counts; we do not store post content or the identity of people who reacted or commented.</li>
</ul>
<h2>How we use it</h2>
<p>Data is used only to display reports and perform the actions you request inside the App. We do not sell data, use it for advertising, or share it with third parties. We do not transfer Meta data to data brokers.</p>
<h2>Storage and security</h2>
<p>Access tokens are stored encrypted (AES-256-GCM) on our server and are never sent to your browser. Report data is fetched from Meta on demand and not stored permanently. A technical log of API calls (endpoint, status and error code, without tokens or personal content) is kept for 30 days for reliability monitoring.</p>
<h2>Deleting your data</h2>
<p>You can delete all data at any time in <b>Settings &rarr; Disconnect and delete my data</b>, by removing the App in your Facebook settings (Settings &amp; privacy &rarr; Business integrations), or by following the <a href="/data-deletion">data deletion instructions</a>.</p>
<h2>Contact</h2>
<p>${esc(CONTACT)}</p>`,
  }),
  terms: () => ({
    title: 'Terms of Service',
    body: `
<p>By using Wosch Software ADS you agree to these terms.</p>
<h2>Service</h2>
<p>The App lets advertisers and agencies connect their own Meta business assets to view advertising reports and manage campaign delivery. You must have permission to access every ad account, business portfolio and Page you connect.</p>
<h2>Your responsibilities</h2>
<p>Changes you make in the App (for example pausing a campaign or editing a budget) are applied to your Meta ad account immediately. You remain responsible for your campaigns, spend and compliance with Meta's Advertising Standards and Platform Terms.</p>
<h2>Availability</h2>
<p>The App depends on Meta's APIs and is provided "as is". We may change or discontinue features at any time.</p>
<h2>Contact</h2>
<p>${esc(CONTACT)}</p>`,
  }),
  'data-deletion': (ctx) => ({
    title: 'Data Deletion Instructions',
    body: `
${ctx.code ? `<div class="box"><b>Deletion request ${esc(ctx.code)}</b><br>Status: ${ctx.deletion ? esc(ctx.deletion.status) + ' on ' + esc(ctx.deletion.at) : 'not found'}</div>` : ''}
<p>You can delete all data Wosch Software ADS stores about you in any of these ways:</p>
<ol>
<li>In the App, open <b>Settings</b> and click <b>Disconnect and delete my data</b>. This revokes the App's permissions on Meta and immediately deletes your tokens, selections and cached Page tokens.</li>
<li>On Facebook, go to <b>Settings &amp; privacy &rarr; Settings &rarr; Business integrations</b>, select <b>Wosch Software ADS</b> and click <b>Remove</b>. Meta notifies us and we delete your data automatically. You will receive a confirmation code that you can check on this page.</li>
<li>Email ${esc(CONTACT)} with the subject "Data deletion" and we will delete your data within 30 days.</li>
</ol>
<p>Data deletion callback URL: <code>${esc(ctx.baseUrl)}/meta/data-deletion</code></p>`,
  }),
};

export function legalPage(name, ctx) {
  const p = pages[name](ctx);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.title} · Wosch Software ADS</title>
<link rel="icon" type="image/x-icon" href="/favicon/favicon.ico?v=2"><link rel="icon" type="image/png" sizes="32x32" href="/favicon/icon-32.png?v=2"><link rel="apple-touch-icon" sizes="180x180" href="/favicon/apple-touch-icon.png?v=2">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Manrope:wght@300..800&display=swap" rel="stylesheet">
<style>
body{margin:0;background:#F7F8FA;color:#111318;font-family:Manrope,system-ui,sans-serif;line-height:1.7}
main{max-width:760px;margin:0 auto;padding:48px 20px 80px}
a{color:#0866FF}.brand{display:flex;gap:8px;align-items:center;text-decoration:none;color:#111318;font-size:18px;margin-bottom:40px}
.brand i{width:32px;height:32px;border-radius:9px;background:#0866FF;color:#fff;display:grid;place-items:center;font-style:normal;font-weight:800}
.card{background:#fff;border:1px solid #E9EDF3;border-radius:18px;padding:32px}
h1{font-weight:400;letter-spacing:-1.2px;font-size:34px;margin:0 0 4px}h2{font-size:16px;margin:28px 0 6px}
small{color:#7B8495}.box{background:#EDF4FF;border-radius:12px;padding:14px 16px;margin:16px 0}code{background:#F2F4F8;padding:2px 6px;border-radius:6px}
</style></head><body><main>
<a class="brand" href="/"><img src="/assets/w-original.png" alt="" width="40" height="40" style="mix-blend-mode:multiply;object-fit:cover"><span><b>Wosch</b> Software <span style="color:#0866FF;font-weight:700">ADS</span></span></a>
<div class="card"><h1>${p.title}</h1><small>Last updated: ${UPDATED}</small>${p.body}</div>
<p style="margin-top:20px"><small><a href="/privacy">Privacy Policy</a> · <a href="/terms">Terms of Service</a> · <a href="/data-deletion">Data Deletion</a></small></p>
</main></body></html>`;
}
