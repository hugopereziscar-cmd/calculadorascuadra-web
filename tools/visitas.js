// Descarga las visitas reales (Cloudflare Web Analytics, sin cookies ni bots)
// y las guarda en visitas.json: { updated, dias: { 'YYYY-MM-DD': { _t, _pv, <idCalculadora>: visitas } } }
// Uso: CF_API_TOKEN=... node tools/visitas.js
const fs = require('fs');
const ACC = process.env.CF_ACCOUNT_ID || '556b867a40bf1cd27ce1fd70e0d6b796';
const TAG = process.env.CF_SITE_TAG || '14b5af1d178a46a796e064b64381810e';
const TOKEN = process.env.CF_API_TOKEN;
if (!TOKEN) { console.error('Falta CF_API_TOKEN'); process.exit(1); }
const DIAS = 30;
const since = new Date(Date.now() - (DIAS - 1) * 864e5).toISOString().slice(0, 10);
const query = `query($acc:String!,$tag:String!,$since:Date!){viewer{accounts(filter:{accountTag:$acc}){
  rumPageloadEventsAdaptiveGroups(limit:10000,filter:{AND:[{siteTag:$tag},{date_geq:$since},{bot:0}]},orderBy:[date_ASC]){
    count sum{visits} dimensions{date requestPath}}}}}`;
const idDe = p => { const m = /^\/(?:[a-z]{2}\/)?calculadoras\/([^/]+)\/?$/.exec(p || ''); return m ? m[1] : null; };
(async () => {
  const r = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { acc: ACC, tag: TAG, since } })
  });
  const j = await r.json();
  if (j.errors && j.errors.length) { console.error(JSON.stringify(j.errors)); process.exit(1); }
  const rows = j.data.viewer.accounts[0].rumPageloadEventsAdaptiveGroups;
  const dias = {};
  for (const x of rows) {
    const d = x.dimensions.date, v = x.sum.visits, pv = x.count;
    const o = dias[d] || (dias[d] = { _t: 0, _pv: 0 });
    o._t += v; o._pv += pv;
    const id = idDe(x.dimensions.requestPath);
    if (id) o[id] = (o[id] || 0) + v;
  }
  let prev = {};
  try { prev = JSON.parse(fs.readFileSync('visitas.json', 'utf8')).dias || {}; } catch (e) {}
  const todos = { ...prev, ...dias };
  const out = { updated: new Date().toISOString(), fuente: 'Cloudflare Web Analytics', dias: todos };
  fs.writeFileSync('visitas.json', JSON.stringify(out, null, 1) + '\n');
  const hoy = dias[new Date().toISOString().slice(0, 10)];
  console.log('Días:', Object.keys(dias).length, '· hoy:', hoy ? hoy._t + ' visitas' : 0);
})().catch(e => { console.error(e); process.exit(1); });
