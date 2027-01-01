/* RateDeck – arka plan servisi: rozet (çoklu yıldızda sırayla döner), fiyat alarmları, alarm geçmişi,
   kaynak kesintisi bildirimi, sayfa içi çeviri baloncuğu (sağ tık ve Alt+Shift+C). */
importScripts('i18n.js', 'shared.js', 'sources.js');

const ALARM = 'kurtakip-tick';
let busy = false;

async function readSettings() {
  await migrateToLocal();
  const s = await chrome.storage.local.get({badges: null, badge: DEF_BADGE, lang: 'auto', alerts: [], trPack: false, hnotif: true});
  setLang(s.lang);
  setTrOn(s.trPack);
  const badges = Array.isArray(s.badges) ? s.badges : (typeof s.badge === 'string' && s.badge ? [s.badge] : []);
  return {badges, alerts: Array.isArray(s.alerts) ? s.alerts : [], hnotif: s.hnotif !== false};
}

function opText(a) {
  if (a.op === 'pct') return t('alPctN', {v: fmt(a.v, 2)});
  return t(a.op === 'gt' ? 'alGtN' : 'alLtN', {v: priceText(a.item, a.v)});
}
function notify(id, title, message) {
  try { chrome.notifications.create(id, {type: 'basic', iconUrl: 'icons/128.png', priority: 2, title, message, contextMessage: t('app')}); } catch (e) {}
}
async function logAlert(a, x) {
  try {
    const log = (await chrome.storage.local.get({alog: []})).alog || [];
    log.push({t: Date.now(), item: a.item, op: a.op, v: a.v, price: x.v, pct: x.pct});
    await chrome.storage.local.set({alog: log.slice(-300)});
  } catch (e) {}
}

/* ---------- kaynak kesintisi: 5 dk'da bir canlı kaynak grupları yoklanır ---------- */
async function healthCheck(hnotif) {
  let st;
  try { st = await chrome.storage.session.get({hchk: 0, out: {}}); } catch (e) { return; }
  if (Date.now() - st.hchk < 5 * 60000) return;
  const out = st.out || {};
  const groups = {...LIVE_GROUPS};
  if (TR_ON) groups.kc = ['harem', 'canli', 'dovizcom'];
  const names = {crypto: t('grpCrypto'), fx: t('grpLiveFx'), kc: t('grpKc')};
  for (const [g, keys] of Object.entries(groups)) {
    const res = await Promise.all(keys.map(k => probe(k).catch(() => false)));
    const o = out[g] || {};
    if (res.every(r => !r)) {
      if (!o.since) o.since = Date.now();
      if (!o.notified && Date.now() - o.since >= 10 * 60000) {
        if (hnotif) notify(`kt-health-${g}`, t('outTitle', {g: names[g]}), t('outMsg'));
        o.notified = true;
      }
      out[g] = o;
    } else {
      if (o.notified && hnotif) notify(`kt-health-${g}-ok`, t('recTitle', {g: names[g]}), '');
      delete out[g];
    }
  }
  try { await chrome.storage.session.set({hchk: Date.now(), out}); } catch (e) {}
}

async function tick() {
  if (busy) return;
  busy = true;
  try {
    const {badges, alerts, hnotif} = await readSettings();
    let idx = 0;
    try { idx = ((await chrome.storage.session.get({bidx: -1})).bidx + 1) % Math.max(1, badges.length); await chrome.storage.session.set({bidx: idx}); } catch (e) {}
    const bid = badges.length ? badges[idx] : null;
    const act = alerts.filter(a => a && a.on);
    const need = new Set(act.map(a => a.item));
    if (bid) need.add(bid);
    const info = {};
    await Promise.all([...need].map(async id => { try { info[id] = await fetchInfo(id); } catch (e) {} }));

    if (!bid) await paintBadge(null);
    else if (info[bid]) await paintBadge(info[bid]);
    else { try { await chrome.action.setTitle({title: `${t('app')} · ${t('badgeErr')}`}); } catch (_) {} }

    const changes = {};
    for (const a of act) {
      const x = info[a.item];
      if (!x) continue;
      if (a.arm === false) {
        const back = a.op === 'gt' ? x.v < a.v * 0.998 : a.op === 'lt' ? x.v > a.v * 1.002 : (x.pct == null || Math.abs(x.pct) < a.v * 0.8);
        if (back) changes[a.id] = {arm: true};
        continue;
      }
      const hit = a.op === 'gt' ? x.v >= a.v : a.op === 'lt' ? x.v <= a.v : (x.pct != null && Math.abs(x.pct) >= a.v);
      if (hit) {
        const ch = x.pct == null ? '' : `  ·  ${t(x.pctKey)} ${pctText(x.pct)}`;
        notify(`kt-${a.id}-${Date.now()}`, `${itemLabel(a.item)}: ${opText(a)}`, `${priceText(a.item, x.v)}${ch}`);
        await logAlert(a, x);   /* sırayla: aynı turda çalan alarmlar birbirinin kaydını ezmesin */
        changes[a.id] = a.rep ? {hit: Date.now(), arm: false} : {hit: Date.now(), on: false};
      }
    }
    if (Object.keys(changes).length) {
      /* popup aynı anda düzenlemiş olabilir: güncel listeyi okuyup sadece değişen alanları yaz */
      const fresh = (await chrome.storage.local.get({alerts: []})).alerts || [];
      await chrome.storage.local.set({alerts: fresh.map(a => (changes[a.id] ? {...a, ...changes[a.id]} : a))});
    }
    await healthCheck(hnotif);
    try { await chrome.storage.local.set({health_bg: {t: Date.now(), h: HEALTH}}); } catch (e) {}
  } catch (e) {
  } finally {
    try { await maybeBackup(); } catch (e) {}
    busy = false;
  }
}

/* ---------- sayfa içi çeviri baloncuğu ---------- */
async function bubblePayload(text) {
  const s = await chrome.storage.local.get({ctgts: null, cmode: 'market', cfee: 0, cman: {}, theme: 'dark', lang: 'auto', trPack: false});
  setLang(s.lang); setTrOn(s.trPack);
  const p = parsePrice(text);
  const from = p.cur || 'USD';
  let tg = Array.isArray(s.ctgts) && s.ctgts.length ? s.ctgts.filter(Boolean) : defTargets();
  tg = [...new Set(tg)].filter(x => x !== from);
  if (!tg.length) tg = [from === 'USD' ? 'EUR' : 'USD'];
  const uf = await usdOf(from);
  const rows = [];
  for (const to of tg.slice(0, 3)) {
    const ut = await usdOf(to);
    if (!uf || !ut) continue;
    const market = uf / ut;
    const man = s.cmode === 'manual' && s.cman && +s.cman[`${from}>${to}`] > 0 ? +s.cman[`${from}>${to}`] : null;
    const rate = man || market, v = p.amt * rate;
    const fee = s.cmode === 'fee' && +s.cfee > 0 ? v * (1 + +s.cfee / 100) : null;
    rows.push({
      main: amountText(to, v),
      sub: `1 ${unitShortText(from)} = ${fmt(rate, (isFx(to) ? fxdec : cdecBasic)(rate))} ${unitShortText(to)}${man ? ' · ' + t('rmManual') : ''}`,
      fee: fee ? `${t('withFee')} (${pctText(+s.cfee)}): ${amountText(to, fee)}` : ''
    });
  }
  return {
    title: `${fmt(p.amt, p.amt % 1 ? 2 : 0)} ${unitShortText(from)}`,
    note: p.cur ? '' : t('assumed', {c: from}),
    rows, err: rows.length ? '' : t('convNA'),
    theme: s.theme, amt: p.amt, from,
    lbl: {open: t('openConv'), close: t('close'), app: t('app')}
  };
}
/* Sayfaya enjekte edilen bağımsız fonksiyon: dış değişken kullanmaz */
function injectBubble(p) {
  const ID = 'ratedeck-bubble';
  const old = document.getElementById(ID); if (old) old.remove();
  let r = null;
  try { const sel = getSelection(); if (sel && sel.rangeCount) r = sel.getRangeAt(0).getBoundingClientRect(); } catch (e) {}
  const host = document.createElement('div');
  host.id = ID;
  host.style.cssText = 'position:fixed;z-index:2147483647;top:0;left:0;width:0;height:0;';
  const sh = host.attachShadow({mode: 'closed'});
  const dark = p.theme === 'dark' || (p.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  const c = dark ? {bg: '#141927', ink: '#f3f5f9', mut: '#8a93a6', line: 'rgba(255,255,255,.1)', acc: '#3b82f6', btn: '#1c2333'} : {bg: '#ffffff', ink: '#0f172a', mut: '#64748b', line: 'rgba(15,23,42,.12)', acc: '#2563eb', btn: '#f1f4f9'};
  sh.innerHTML = `<style>
    .b{position:fixed;min-width:230px;max-width:320px;background:${c.bg};color:${c.ink};border:1px solid ${c.line};border-radius:14px;padding:12px 14px;box-shadow:0 12px 40px rgba(0,0,0,.28);font:13px/1.4 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;animation:in .14s ease-out}
    @keyframes in{from{opacity:0;transform:translateY(4px)}}
    @media (prefers-reduced-motion:reduce){.b{animation:none}}
    .h{display:flex;align-items:center;gap:8px;margin-bottom:8px}.h b{flex:1;font-size:12px;color:${c.mut};font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .x{border:0;background:none;color:${c.mut};cursor:pointer;font-size:16px;line-height:1;padding:2px 4px;border-radius:6px}.x:hover{background:${c.btn};color:${c.ink}}
    .r{padding:6px 0;border-top:1px solid ${c.line}}.r:first-of-type{border-top:0}
    .m{font-size:18px;font-weight:700;letter-spacing:-.01em;font-variant-numeric:tabular-nums}
    .s{color:${c.mut};font-size:12px;font-variant-numeric:tabular-nums}.f{color:${c.ink};font-size:12px;margin-top:2px;font-variant-numeric:tabular-nums}
    .n{color:${c.mut};font-size:12px;margin-bottom:4px}.e{color:#ef4444;font-size:12px}
    .o{margin-top:8px;width:100%;height:32px;border-radius:8px;border:1px solid ${c.line};background:${c.btn};color:${c.ink};font:inherit;font-weight:600;cursor:pointer}.o:hover{border-color:${c.acc}}
  </style><div class="b" role="dialog"><div class="h"><b></b><button class="x" type="button">×</button></div><div class="n"></div><div class="rs"></div><button class="o" type="button"></button></div>`;
  const box = sh.querySelector('.b');
  sh.querySelector('.h b').textContent = `${p.lbl.app} · ${p.title}`;
  sh.querySelector('.x').setAttribute('aria-label', p.lbl.close);
  sh.querySelector('.n').textContent = p.note; if (!p.note) sh.querySelector('.n').remove();
  const rs = sh.querySelector('.rs');
  if (p.err) { const e = document.createElement('div'); e.className = 'e'; e.textContent = p.err; rs.appendChild(e); }
  for (const row of p.rows) {
    const d = document.createElement('div'); d.className = 'r';
    const m = document.createElement('div'); m.className = 'm'; m.textContent = row.main;
    const s = document.createElement('div'); s.className = 's'; s.textContent = row.sub;
    d.append(m, s);
    if (row.fee) { const f = document.createElement('div'); f.className = 'f'; f.textContent = row.fee; d.appendChild(f); }
    rs.appendChild(d);
  }
  sh.querySelector('.o').textContent = p.lbl.open;
  document.documentElement.appendChild(host);
  const W = box.offsetWidth, H = box.offsetHeight;
  const rr = r && (r.width || r.height) ? r : {left: innerWidth / 2 - W / 2, right: innerWidth / 2, top: 80, bottom: 80};
  let top = rr.bottom + 8; if (top + H > innerHeight - 8) top = Math.max(8, rr.top - H - 8);
  box.style.top = top + 'px';
  box.style.left = Math.max(8, Math.min(innerWidth - W - 8, rr.left)) + 'px';
  const close = () => { host.remove(); document.removeEventListener('mousedown', outside, true); document.removeEventListener('keydown', esc, true); };
  const outside = e => { if (!e.composedPath().includes(host)) close(); };
  const esc = e => { if (e.key === 'Escape') close(); };
  setTimeout(() => { document.addEventListener('mousedown', outside, true); document.addEventListener('keydown', esc, true); }, 0);
  sh.querySelector('.x').onclick = close;
  sh.querySelector('.o').onclick = () => { try { chrome.runtime.sendMessage({type: 'kt-open-conv', amt: p.amt, from: p.from}); } catch (e) {} close(); };
}
function openConvWindow(amt, from) {
  const q = new URLSearchParams({conv: '1', amt: String(amt || 1), from: from || ''});
  chrome.windows.create({url: chrome.runtime.getURL(`popup.html?${q}`), type: 'popup', width: 420, height: 640});
}
async function showBubble(tabId, text) {
  const payload = await bubblePayload(text);
  try {
    await chrome.scripting.executeScript({target: {tabId}, func: injectBubble, args: [payload]});
  } catch (e) {
    openConvWindow(payload.amt, payload.from); /* chrome:// ve mağaza sayfaları gibi yerlerde sayfaya yazılamaz */
  }
}

function setupMenu() {
  try {
    chrome.contextMenus.removeAll(() => {
      chrome.contextMenus.create({id: 'kt-conv', title: t('ctxConv'), contexts: ['selection']}, () => void chrome.runtime.lastError);
    });
  } catch (e) {}
}
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== 'kt-conv') return;
  if (tab && tab.id >= 0) showBubble(tab.id, info.selectionText);
  else { const p = parsePrice(info.selectionText); openConvWindow(p.amt, p.cur); }
});
chrome.commands.onCommand.addListener(async (cmd, tab) => {
  if (cmd !== 'convert-selection') return;
  await readSettings();
  let text = '';
  try {
    const [r] = await chrome.scripting.executeScript({target: {tabId: tab.id}, func: () => String(getSelection() || '').slice(0, 200)});
    text = (r && r.result) || '';
  } catch (e) {}
  if (text.trim()) showBubble(tab.id, text);
  else openConvWindow(1, '');
});
chrome.runtime.onMessage.addListener(msg => {
  if (msg && msg.type === 'kt-open-conv') openConvWindow(msg.amt, msg.from);
});
chrome.notifications.onClicked.addListener(id => {
  chrome.notifications.clear(id);
  const open = chrome.action.openPopup ? chrome.action.openPopup() : Promise.reject();
  Promise.resolve(open).catch(() => chrome.tabs.create({url: chrome.runtime.getURL('popup.html#full')}));
});

function ensureAlarm() {
  chrome.alarms.get(ALARM, a => { if (!a) chrome.alarms.create(ALARM, {periodInMinutes: 0.5, delayInMinutes: 0.1}); });
}
chrome.runtime.onInstalled.addListener(async det => {
  await migrateToLocal();
  if (det && det.reason === 'update') { try { await chrome.storage.local.set({wnShow: chrome.runtime.getManifest().version}); } catch (e) {} }
  const cur = await chrome.storage.local.get(SET_KEYS);
  const init = {};
  if (!Array.isArray(cur.items)) init.items = DEF_ITEMS;
  if (!Array.isArray(cur.badges)) init.badges = typeof cur.badge === 'string' ? (cur.badge ? [cur.badge] : []) : [DEF_BADGE];
  if (typeof cur.fxq !== 'string') init.fxq = DEF_FXQ;
  if (!Array.isArray(cur.ctgts)) init.ctgts = defTargets();
  if (Object.keys(init).length) await chrome.storage.local.set(init);
  await readSettings();
  setupMenu();
  pruneHist();
  ensureAlarm();
  tick();
});
chrome.runtime.onStartup.addListener(async () => { await readSettings(); setupMenu(); ensureAlarm(); tick(); pruneHist(); });
chrome.alarms.onAlarm.addListener(a => { if (a.name === ALARM) tick(); });
chrome.storage.onChanged.addListener(async (ch, area) => {
  if (area !== 'local') return;
  /* ayar değişti: bir sonraki turda (en az 15 sn sonra) Google hesabına yedeklenecek */
  if (SET_KEYS.some(k => ch[k])) { try { await chrome.storage.local.set({bkDirty: true, bkDirtyT: Date.now()}); } catch (e) {} }
  if (ch.lang || ch.trPack) { await readSettings(); setupMenu(); }
  if (ch.badges || ch.lang || ch.bstyle || ch.bth || ch.uiDark) tick();
});
ensureAlarm();
