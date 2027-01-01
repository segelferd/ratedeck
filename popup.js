/* RateDeck – popup arayüzü. i18n.js, shared.js ve sources.js'ten sonra yüklenir. */
(async () => {
const $ = s => document.querySelector(s);
const body = document.body, root = document.documentElement;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const norm = s => String(s).replace(/I/g, 'ı').replace(/İ/g, 'i').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '');
const hue = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 50% 34%)`; };
const pill = p => `<span class="pill ${p > 0 ? 'up' : p < 0 ? 'dn' : 'fl'}">${pctText(p)}</span>`;
const ID_RE = /^[cf]:[A-Z0-9]+\/[A-Z0-9]+$/;
const split = id => id.slice(2).split('/');
const debounce = (fn, ms) => { let h; return (...a) => { clearTimeout(h); h = setTimeout(() => fn(...a), ms); }; };
const money = (code, v) => { const s = symOf(code); const d = v >= 1000 ? 2 : fxdec(Math.abs(v) || 1); return `${s}${fmt(v, d)}${s ? '' : ' ' + code}`; };
/* tutar (portföy, çevirici): fiat 2 ondalık, kripto ve küçük değerler daha hassas */
const amtDec = (code, v) => { const a = Math.abs(v); if (isFx(code)) return a >= 1 ? 2 : METALS[code] ? 4 : fxdec(a || 1); return a >= 1000 ? 2 : a >= 1 ? 4 : cdecBasic(a || 1); };
const amount = (code, v) => { const s = symOf(code); return `${s}${fmt(v, amtDec(code, v))}${s ? '' : ' ' + code}`; };

/* CSV: Türkçe/Almanca/Fransızca/İspanyolca Excel için ';' ve virgül ondalık, İngilizcede ',' */
function csvDownload(name, header, rows) {
  if (!rows.length) return false;
  const comma = decSep() === ',';
  const del = comma ? ';' : ',';
  const cell = v => {
    if (v == null) return '';
    if (typeof v === 'number') { if (!isFinite(v)) return ''; const r = String(+v.toPrecision(10)); return comma ? r.replace('.', ',') : r; }
    const s = String(v);
    return /[";,\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const txt = '﻿' + [header, ...rows].map(r => r.map(cell).join(del)).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], {type: 'text/csv;charset=utf-8'}));
  a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return true;
}
const localTime = ts => new Date(ts).toLocaleString(locale(), {year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit'});

const params = new URLSearchParams(location.search);
if (location.hash === '#full' || params.get('conv')) body.classList.add('full');
if (params.get('conv')) body.classList.add('win');

/* ---------- ayarlar ---------- */
await migrateToLocal();
const st0 = await chrome.storage.local.get({items: DEF_ITEMS, badges: null, badge: DEF_BADGE, fxq: DEF_FXQ, view: 'cards', theme: 'dark', lang: 'auto', spark: true, alerts: [], hold: {}, pcur: 'USD', sortBy: 'manual', cmode: 'market', cfee: 0, cman: {}, ctgts: null, trPack: false, hnotif: true, bstyle: 'icon', bth: 'auto', uiDark: null, lastPx: {}});
let {items, badges, fxq, view, theme, lang, spark, alerts, hold, pcur, sortBy, cmode, cfee, cman, ctgts, trPack, hnotif, bstyle, bth} = st0;
/* tarayıcının açık/koyu modunu kaydet: "Otomatik" simge rengi buna göre çizilir (service worker bunu kendisi okuyamaz) */
try { const mq = matchMedia('(prefers-color-scheme: dark)'); const rec = () => chrome.storage.local.set({uiDark: mq.matches}).catch(() => {}); if (st0.uiDark !== mq.matches) rec(); mq.addEventListener('change', rec); } catch (e) {}
if (!['manual', 'desc', 'asc', 'name'].includes(sortBy)) sortBy = 'manual';
if (!['market', 'fee', 'manual'].includes(cmode)) cmode = 'market';
cfee = +cfee || 0; if (!cman || typeof cman !== 'object') cman = {};
if (!Array.isArray(ctgts) || !ctgts.length) ctgts = defTargets();
trPack = trPack === true; hnotif = hnotif !== false;
setTrOn(trPack);
items = Array.isArray(items) ? items.filter(x => typeof x === 'string' && ID_RE.test(x)) : DEF_ITEMS.slice();
if (!Array.isArray(badges)) badges = typeof st0.badge === 'string' && st0.badge ? [st0.badge] : [];
badges = badges.filter(b => items.includes(b));
if (typeof fxq !== 'string') fxq = DEF_FXQ;
if (!['cards', 'list'].includes(view)) view = 'cards';
if (!['dark', 'light', 'system'].includes(theme)) theme = 'dark';
spark = spark !== false;
if (!Array.isArray(alerts)) alerts = [];
if (!hold || typeof hold !== 'object') hold = {};
if (typeof pcur !== 'string') pcur = 'USD';
setLang(lang);
const save = o => chrome.storage.local.set(o).catch(() => {});

function applyLook() {
  root.dataset.theme = theme;
  root.lang = LANG;
  body.classList.toggle('view-list', view === 'list');
  body.classList.toggle('view-cards', view !== 'list');
  body.classList.toggle('nospark', !spark);
  document.querySelectorAll('#viewSeg button').forEach(b => b.setAttribute('aria-checked', b.dataset.view === view));
}
function applyI18n() {
  document.querySelectorAll('[data-i]').forEach(el => { el.textContent = t(el.dataset.i); });
  document.querySelectorAll('[data-i-title]').forEach(el => { el.title = t(el.dataset.iTitle); el.setAttribute('aria-label', t(el.dataset.iTitle)); });
  document.title = t('app');
}

/* ---------- ikonlar ---------- */
const SVG_ETH = '<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 2l6.2 10.2L12 15.9 5.8 12.2z"/><path fill="#fff" opacity=".75" d="M12 17.1l6.2-3.7L12 22l-6.2-8.6z"/></svg>';
const SVG_SOL = '<svg width="15" height="15" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7.2 5h12.3l-2.7 3H4.5z"/><path d="M4.5 10.5h12.3l2.7 3H7.2z"/><path d="M7.2 16h12.3l-2.7 3H4.5z"/></svg>';
const SVG_STAR = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>';
const SVG_X = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const SVG_GRIP = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>';
const SVG_BACK = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
const SVG_BELL = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
const SVG_SWAP = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4v16M3 8l4-4 4 4"/><path d="M17 20V4M21 16l-4 4-4-4"/></svg>';
const SVG_CONV = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4L3 8l4 4"/><path d="M3 8h13a4 4 0 0 1 4 4"/><path d="M17 20l4-4-4-4"/><path d="M21 16H8a4 4 0 0 1-4-4"/></svg>';
function icC(b) {
  const inner = b === 'BTC' ? '₿' : b === 'ETH' ? SVG_ETH : b === 'SOL' ? SVG_SOL : esc(b.slice(0, b.length > 4 ? 1 : Math.min(b.length, 3)));
  const small = b.length >= 3 && !['BTC', 'ETH', 'SOL'].includes(b);
  return `<span class="ic${small ? ' sm' : ''}" style="background:${CC[b] || hue(b)}">${inner}</span>`;
}
function icF(a) {
  if (KC_GOLD[a]) {
    const sv = KC_GOLD[a].silver;
    return `<span class="ic kc" style="background:${sv ? 'linear-gradient(160deg,#eef1f5,#9aa3b0)' : 'linear-gradient(160deg,#f6d365,#c9971c)'};color:${sv ? '#1f2430' : '#3b2a05'};font-size:${KC_GOLD[a].ic.length > 1 ? 11 : 13}px">${esc(KC_GOLD[a].ic)}</span>`;
  }
  if (isKC(a)) return icF(a.slice(2)).replace('class="ic"', 'class="ic kc"');
  const m = METALS[a];
  if (m) {
    const gold = m.ic === 'Au';
    const bg = gold ? 'linear-gradient(160deg,#f6d365,#c9971c)' : 'linear-gradient(160deg,#eef1f5,#9aa3b0)';
    return `<span class="ic mt" style="background:${bg};color:${gold ? '#3b2a05' : '#1f2430'}">${m.ic}</span>`;
  }
  const s = SYM[a];
  return `<span class="ic${s ? '' : ' sm'}" style="background:${FXC[a] || hue(a)}">${esc(s || a)}</span>`;
}
const icU = code => (isFx(code) ? icF(code) : icC(code));
const icon = id => (id[0] === 'c' ? icC(split(id)[0]) : icF(split(id)[0]));
const titleOf = id => { const [a, b] = split(id); return `${esc(id[0] === 'c' ? a : fxTitle(a))}<span> / ${esc(b)}</span>`; };
const nameOf = id => { const a = split(id)[0]; return id[0] === 'c' ? (CN[a] || a) : fxSub(a); };
const cardSub = a => (isKC(a) ? 'Kapalıçarşı' : fxSub(a));
const ordered = () => {
  if (sortBy === 'manual') return items;
  const pc = id => { if (id[0] === 'c') { const d = cd[split(id).join('/')]; return d && d.pct != null ? d.pct : null; } const st = fd[id]; return st && st.q ? fxPct(id, st.q) : null; };
  const lab = id => itemLabel(id);
  return [...items].sort((a, b) => {
    if (sortBy === 'name') return lab(a).localeCompare(lab(b), locale());
    const x = pc(a), y = pc(b);
    if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;
    return sortBy === 'desc' ? y - x : x - y;
  });
};
const unitName = c => (METALS[c] ? `${metalTitle(c)} · ${metalSub(c)}` : isFx(c) ? curName(c) : (CN[c] || c));
const unitShort = c => (METALS[c] ? `${metalTitle(c)} (${t(METALS[c].g ? 'wGram' : 'wOunce')})` : c);

/* ---------- veri durumu ---------- */
const cd = {};          // kripto sembol -> {last, pct, high, low, prev, src, t}
const fd = {};          // fx id -> {q, prev, none, err}
const hist = {};        // id -> mini grafik serisi [[ts, v]]
let ref = null, lastAny = 0;
/* son bilinen fiyatlar: açılışta ve bağlantı yokken gösterilir (7 güne kadar) */
const LASTPX = (st0.lastPx && typeof st0.lastPx === 'object') ? st0.lastPx : {};
for (const id of items) {
  const x = LASTPX[id]; if (!x || !(x.ts > Date.now() - 7 * 864e5)) continue;
  if (id[0] === 'c' && x.v > 0) cd[split(id).join('/')] = {last: x.v, pct: x.pct ?? null, high: x.hi || null, low: x.lo || null, src: x.src, t: x.ts, stale: true};
  /* ck: denetimli sürümde kaydedildi. Dolarsız çiftlerin daha eski kaydı yanlış olabilir, gösterilmez (silinmez) */
  else if (id[0] === 'f' && !x.ck && !isKC(split(id)[0]) && !split(id).includes('USD')) continue;
  else if (id[0] === 'f' && x.bid > 0) fd[id] = {q: {bid: x.bid, ask: x.ask || x.bid, mid: !!x.mid, src: x.src || '', ts: x.ts, pct: x.pct ?? null, stale: true}};
}
const hm = ts => { const d = new Date(ts); return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString(locale(), {hour: '2-digit', minute: '2-digit'}) : dateTimeText(d); };
function snapLast() {
  const o = {};
  for (const id of items) {
    if (id[0] === 'c') { const d = cd[split(id).join('/')]; if (d && !d.stale && d.last > 0) { o[id] = {v: d.last, pct: d.pct ?? null, hi: d.high || null, lo: d.low || null, src: d.src, ts: d.t || Date.now()}; continue; } }
    else { const st = fd[id]; if (st && st.q && st.t && st.q.bid > 0) { o[id] = {bid: st.q.bid, ask: st.q.ask, mid: !!st.q.mid, src: st.q.src, ts: st.t, pct: fxPct(id, st.q), ck: 1}; continue; } }   /* t: fiyatın alındığı an */
    if (LASTPX[id]) o[id] = LASTPX[id];
  }
  Object.keys(LASTPX).forEach(k => delete LASTPX[k]); Object.assign(LASTPX, o);
  chrome.storage.local.set({lastPx: o}).catch(() => {});
}
setInterval(() => { if (lastAny) snapLast(); }, 15000);
addEventListener('pagehide', () => { if (lastAny) snapLast(); });
let ws = null, wsOk = false, lastMsg = 0, back = 1000, subd = new Set();
const startT = Date.now();
const bad = new Set();
let pairs = null, pairsSt = 'idle';

const curPrice = id => {
  if (id[0] === 'c') { const d = cd[split(id).join('/')]; return d ? d.last : null; }
  const st = fd[id]; return st && st.q ? (st.q.mid ? st.q.bid : st.q.ask) : null;
};
const midPrice = id => {
  if (id[0] === 'c') return curPrice(id);
  const st = fd[id]; return st && st.q ? (st.q.bid + st.q.ask) / 2 : null;
};
/* 1 birim kaç USD: önce panodaki canlı veri, yoksa kaynak zinciri */
async function usdLive(code) {
  if (code === 'USD') return 1;
  if (['USDT', 'USDC'].includes(code) && !cd[`${code}/USD`]) { const v = await usdOf(code); return v || 1; }
  const c = cd[`${code}/USD`]; if (c) return c.last;
  const f = fd[`f:${code}/USD`]; if (f && f.q) return (f.q.bid + f.q.ask) / 2;
  return usdOf(code);
}

/* ---------- sayfalar ---------- */
let page = 'app';
function showPage(p) {
  page = p;
  for (const id of ['app', 'set', 'det', 'conv']) $('#' + id).hidden = id !== p;
  body.classList.toggle('sub-open', p !== 'app');
  if (p === 'app') requestAnimationFrame(() => { for (const id of items) drawSpark(id, true); });
}
document.addEventListener('click', e => { if (e.target.closest('.back')) { showPage('app'); $('#openSet').focus(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && page !== 'app') { e.preventDefault(); showPage('app'); } });

/* ---------- pano ---------- */
const grid = $('#grid');
let refs = new Map();

function holdLine(id) {
  const h = hold[id];
  if (!h || !(h.q > 0)) return '';
  return `<div class="hl" data-hl></div>`;
}
function cardHTML(id) {
  const fx = id[0] === 'f';
  return `<article class="card${badges.includes(id) ? ' pinned' : ''}" data-id="${esc(id)}" tabindex="0" role="button" title="${esc(t('openDetail'))}">
    <div class="hd">${icon(id)}<div><div class="tt">${titleOf(id)}</div><div class="sub">${esc(fx ? cardSub(split(id)[0]) : nameOf(id))}${fx ? ' · ' + esc(t('ask')) : ''}</div></div></div>
    <div class="px"><span class="na">-</span></div>
    <div class="meta">${esc(t(fx ? 'bid' : 'h24'))} -</div>
    ${holdLine(id)}
    <div class="spk"></div>
    <div class="ft"><span class="src">${fx ? 'Swissquote' : 'Kraken'}</span><span class="lv wait"><i></i><em>${esc(t(fx ? 'waiting' : 'connecting'))}</em></span></div>
  </article>`;
}
function rowHTML(id) {
  return `<article class="li${badges.includes(id) ? ' pinned' : ''}" data-id="${esc(id)}" tabindex="0" role="button">
    ${icon(id)}
    <div><div class="tt">${titleOf(id)}<i class="dot wait"></i></div><div class="sub">${esc(id[0] === 'f' ? cardSub(split(id)[0]) : nameOf(id))}</div>${holdLine(id)}</div>
    <div class="spk"></div>
    <div class="pr"><div class="px"><span class="na">-</span></div><span class="ch"></span></div>
  </article>`;
}

function renderGrid() {
  if (!items.length) {
    grid.innerHTML = `<div class="empty">${esc(t('emptyGrid'))}<br><button class="a add" id="emptyAdd">${esc(t('settings'))}</button></div>`;
    $('#emptyAdd').onclick = () => openSet('c');
    refs = new Map(); renderSum();
    return;
  }
  const ord = ordered(); lastOrder = ord.join('|');
  grid.innerHTML = view === 'list' ? `<div class="lst">${ord.map(rowHTML).join('')}</div>` : ord.map(cardHTML).join('');
  refs = new Map();
  grid.querySelectorAll('[data-id]').forEach(el => refs.set(el.dataset.id, {
    el, px: el.querySelector('.px'), meta: el.querySelector('.meta'), ch: el.querySelector('.ch'), lv: el.querySelector('.lv'),
    dot: el.querySelector('.dot'), src: el.querySelector('.src'), sub: el.querySelector('.sub'), spk: el.querySelector('.spk'), hl: el.querySelector('[data-hl]')
  }));
  for (const id of items) id[0] === 'c' ? paintC(split(id).join('/')) : paintF(id);
  requestAnimationFrame(() => { for (const id of items) drawSpark(id, true); });
  renderSum();
}
let lastOrder = '';
setInterval(() => { if (sortBy !== 'manual' && page === 'app' && ordered().join('|') !== lastOrder) renderGrid(); }, 10000);
grid.addEventListener('click', e => { const el = e.target.closest('[data-id]'); if (el) openDet(el.dataset.id); });
grid.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const el = e.target.closest('[data-id]'); if (el) { e.preventDefault(); openDet(el.dataset.id); } } });

function setPx(el, q, v, d, prev) {
  const [ip, dp] = numParts(v, d);
  const sym = symOf(q);
  el.innerHTML = `${sym ? `<span class="c">${esc(sym)}</span>` : ''}<span class="i">${esc(ip)}</span><span class="d">${esc(dp)}</span>${sym ? '' : `<span class="u">${esc(q)}</span>`}`;
  if (prev != null && v !== prev) {
    el.classList.remove('fu', 'fd'); void el.offsetWidth;
    el.classList.add(v > prev ? 'fu' : 'fd');
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('fu', 'fd'), 650);
  }
}
function setLive(r, state, text, tip) {
  const cls = state === 'ok' ? '' : ' ' + state;
  if (r.lv) { r.lv.className = 'lv' + cls; r.lv.querySelector('em').textContent = text; r.lv.title = tip || ''; }
  if (r.dot) { r.dot.className = 'dot' + cls; r.el.title = [text, tip].filter(Boolean).join(' · '); }
}
function cdec(v, sym) {
  if (v >= 1) return 2;
  const p = pairs && pairs.get(sym) && pairs.get(sym).price_precision;
  return p != null ? Math.min(Math.max(p, 4), 10) : cdecBasic(v);
}
function paintHold(id, r) {
  if (hold[id] && hold[id].q > 0 && page === 'app') sumSoon();
  if (!r.hl) return;
  const h = hold[id], v = midPrice(id);
  if (!h || !(h.q > 0) || v == null) { r.hl.textContent = ''; return; }
  const [a, b] = split(id);
  const qtx = fmt(h.q, h.q % 1 ? Math.min(8, Math.max(2, String(h.q).split('.')[1].length)) : 0);
  r.hl.textContent = view === 'list' ? `${qtx} · ${amount(b, h.q * v)}` : `${qtx} ${unitShort(a)} · ${amount(b, h.q * v)}`;
}

function paintC(sym) {
  const id = 'c:' + sym, r = refs.get(id);
  if (page === 'det' && det && det.id === id) paintDet();
  if (!r) return;
  const d = cd[sym], q = sym.split('/')[1];
  if (bad.has(sym) && !d) {
    r.px.innerHTML = '<span class="na">-</span>';
    if (r.meta) r.meta.textContent = t('krUnknown');
    setLive(r, 'off', t('notFound'), t('pairMissing'));
    return;
  }
  if (d) {
    setPx(r.px, q, d.last, cdec(d.last, sym), d.prev); d.prev = null;
    if (r.meta) r.meta.innerHTML = `${esc(t('h24'))} ${d.pct == null ? '-' : pill(d.pct)}`;
    if (r.ch) r.ch.innerHTML = d.pct == null ? '' : pill(d.pct);
    if (r.src) { r.src.textContent = shortSrc(d.src || SRC.kraken); r.src.title = d.src || SRC.kraken; }
    paintHold(id, r);
    drawSpark(id);
  }
  r.el.classList.toggle('stale', !!(d && d.stale));
  if (d && d.stale) { setLive(r, 'wait', t('lastKnown', {t: hm(d.t)}), t('tipLastKnown', {t: dateTimeText(new Date(d.t))})); return; }
  const alt = d && d.src && d.src !== SRC.kraken;
  if (!d && !wsOk && fbErr.has(sym)) { setLive(r, 'off', t('offline'), t('tipErr')); return; }
  if (d && alt && Date.now() - d.t < 20000) setLive(r, 'ok', t('live'), t('tipRest', {s: d.src}));
  else if (wsOk && d && !alt) setLive(r, 'ok', t('live'), t('tipKraken'));
  else setLive(r, 'wait', t(wsOk ? 'waiting' : 'connecting'));
}

function fxPct(id, q) { if (q && q.stale) return q.pct ?? null; const [a, b] = split(id); return fxChange(ref, a, b, q); }
function fxState(q) {
  if (q.calc) return ['wait', t('calcRate'), t('tipCalc')];
  if (q.daily) return ['wait', t('dailyRate'), t('tipDaily')];
  if (q.kc && Date.now() - q.ts <= 15 * 60000) return ['ok', t('live'), t('tipKc', {s: q.src})];
  const old = Date.now() - q.ts > 15 * 60000;
  if (old) return ['wait', t('closedShort'), t('tipClosed', {t: dateTimeText(new Date(q.ts))})];
  return ['ok', t('live'), q.src.includes(SRC.sq) && !q.mid ? t('tipSq') : q.src === SRC.cb ? t('tipCb') : t('tipRest', {s: q.src})];
}
const shortSrc = s => String(s || '').replace('Coinbase Exchange', 'Coinbase').replace('Yahoo Finance', 'Yahoo').replace(' · USDT', '');
const srcLabel = q => shortSrc(q.src) + (q.fut ? ' · ' + t('fut') : '');
function paintF(id) {
  if (page === 'det' && det && det.id === id) paintDet();
  const r = refs.get(id), st = fd[id];
  if (!r || !st) return;
  const [a, b] = split(id);
  if (st.none && !st.q) {
    r.px.innerHTML = '<span class="na">-</span>';
    if (r.meta) r.meta.textContent = t('pairMissing');
    setLive(r, 'off', t('noData'), t('pairMissing'));
    return;
  }
  if (st.q) {
    const q = st.q, v = q.mid ? q.bid : q.ask, p = fxPct(id, q);
    const s = symOf(b), unit = s ? '' : ' ' + b;
    setPx(r.px, b, v, fxdec(v), st.prev); st.prev = null;
    if (r.src) { r.src.textContent = srcLabel(q); r.src.title = srcLabel(q); }
    if (r.meta) {
      r.sub.textContent = r.sub.title = `${cardSub(a)} · ${t(q.mid ? 'mid' : 'ask')}`;
      r.meta.innerHTML = q.mid
        ? `${esc(t('vsY'))} ${p == null ? '-' : pill(p)}`
        : `${esc(t('bid'))} ${esc(s)}${fmt(q.bid, fxdec(q.bid))}${esc(unit)}${p == null ? '' : `<span class="r">${pill(p)}</span>`}`;
      r.meta.title = p != null && ref && ref.date ? t('tipRef', {d: ref.date}) : '';
    }
    if (r.ch) r.ch.innerHTML = p == null ? '' : pill(p);
    r._ba = q.mid ? '' : t('tipBidAsk', {b: s + fmt(q.bid, fxdec(q.bid)) + unit, a: s + fmt(q.ask, fxdec(q.ask)) + unit});
    paintHold(id, r);
    drawSpark(id);
  }
  r.el.classList.toggle('stale', !!(st.q && st.q.stale));
  if (st.q && st.q.stale) { setLive(r, 'wait', t('lastKnown', {t: hm(st.q.ts)}), t('tipLastKnown', {t: dateTimeText(new Date(st.q.ts))})); return; }
  const extra = [r._ba, st.q && st.q.fut ? t('tipFut') : ''].filter(Boolean).join(' · ');
  if (st.err && !st.q) setLive(r, 'off', t('offline'), t('tipErr'));
  else if (st.err) setLive(r, 'wait', t('reconnecting'), t('tipErr'));
  else if (st.q) { const [s2, tx, tip] = fxState(st.q); setLive(r, s2, tx, [tip, extra].filter(Boolean).join(' · ')); }
}

/* ---------- mini grafik ---------- */
let gidN = 0;
/* canlı fiyatı seriye ekler. Kripto mumlarında son mum henüz kapanmamış mumdur: süresi dolmadıysa
   son değer canlı fiyatla güncellenir, dolduysa yeni nokta eklenir ve pencere kayar (24 saat sabit kalır). */
function liveSeries(pts, live, inprog) {
  if (live == null || pts.length < 2) return pts;
  const out = pts.slice(), n = out.length, step = out[n - 1][0] - out[n - 2][0], now = Date.now();
  if (inprog && step > 0 && now < out[n - 1][0] + step) out[n - 1] = [out[n - 1][0], live];
  else { out.push([now, live]); if (inprog) out.shift(); }
  return out;
}
/* bayat (son bilinen) fiyat seriye eklenmez: taze geçmiş ondan daha günceldir */
const freshMid = id => {
  if (id[0] === 'c') { const d = cd[split(id).join('/')]; return d && !d.stale ? d.last : null; }
  const st = fd[id]; return st && st.q && !st.q.stale ? (st.q.bid + st.q.ask) / 2 : null;
};
const histOld = {};   /* id -> kaydın zamanı: grafik eski kayıttan çiziliyor, canlı fiyat eklenmez */
function series(id) {
  const h = hist[id]; if (!h || h.length < 2) return null;
  const s = liveSeries(h, histOld[id] ? null : freshMid(id), id[0] === 'c').map(p => p[1]);
  return s.length > 1 ? s : null;
}
function svgChart(s, W, H, pad) {
  let lo = Math.min(...s), hi = Math.max(...s);
  if (hi === lo) { hi += Math.abs(hi) * .001 || 1; lo -= Math.abs(lo) * .001 || 1; }
  const X = i => (i / (s.length - 1)) * (W - 3), Y = v => pad + (1 - (v - lo) / (hi - lo)) * (H - pad * 2);
  const line = s.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  return {X, Y, lo, hi, line, area: `${line}L${X(s.length - 1).toFixed(1)} ${H}L0 ${H}Z`};
}
function svgMarkup(s, W, H, pad, col) {
  const c = svgChart(s, W, H, pad), g = 'g' + (++gidN);
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${col};stop-opacity:.25"/><stop offset="1" style="stop-color:${col};stop-opacity:0"/></linearGradient></defs><path d="${c.area}" fill="url(#${g})"/><path d="${c.line}" style="fill:none;stroke:${col};stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke"/><circle cx="${c.X(s.length - 1).toFixed(1)}" cy="${c.Y(s[s.length - 1]).toFixed(1)}" r="2.4" style="fill:${col}"/></svg>`;
}
function sparkLabel(id, s) {
  if (id[0] === 'c') {
    const d = cd[split(id).join('/')];
    if (d && d.high > 0 && d.low > 0) return `<span title="${esc(t('range24'))}">↑${esc(fmtShort(d.high))}<br>↓${esc(fmtShort(d.low))}</span>`;
    return esc(t('h24'));
  }
  const p = (s[s.length - 1] / s[0] - 1) * 100;
  return `${esc(t('d7s'))}<br><b class="${p > 0 ? 'u' : p < 0 ? 'd' : ''}">${esc(pctText(p))}</b>`;
}
function drawSpark(id, force) {
  const r = refs.get(id);
  if (!spark || !r || !r.spk) return;
  if (!force && r._sp && Date.now() - r._sp < 1500) return;
  const s = series(id);
  if (!s) { r.spk.innerHTML = ''; r.sv = null; return; }
  r._sp = Date.now();
  if (!r.sv) { r.spk.innerHTML = '<div class="sv"></div><span class="lb"></span>'; r.sv = r.spk.firstChild; r.lb = r.spk.lastChild; }
  const W = r.sv.clientWidth || 100, H = r.sv.clientHeight || 30;
  r.sv.innerHTML = svgMarkup(s, W, H, 3, s[s.length - 1] >= s[0] ? 'var(--up)' : 'var(--dn)');
  r.lb.innerHTML = sparkLabel(id, s);
  r.spk.title = histOld[id] ? t('histOld', {t: dateTimeText(new Date(histOld[id]))}) : '';
}
/* grafik geçmişi: kart ve detay aynı önbelleği kullanır. Önbellek hemen çizilir, süresi dolduysa
   arkada tazelenir; aynı veri için aynı anda tek istek gider. */
const HFRESH = {'1d': 60e3, '1w': 5 * 60e3, '1m': 30 * 60e3, '7d': 15 * 60e3};
const HSHOW = 30 * 60e3;   /* bundan eski önbellek, taze veri gelemezse gösterilir */
const hKey = (id, r) => `hc1:${id}|${r}`;
const hMem = {}, hFly = {};
function histFetch(id, r) {
  const k = hKey(id, r);
  if (hFly[k]) return hFly[k];
  const [a, b] = split(id);
  return hFly[k] = (id[0] === 'c' ? cryptoHist(a, b, r) : fxHist(a, b, r)).then(v => {
    if (!v || !v.pts || v.pts.length < 2) return null;
    const e = {t: Date.now(), v}; hMem[k] = e;
    chrome.storage.local.set({[k]: e}).catch(() => {});
    return v;
  }).catch(() => null).finally(() => { delete hFly[k]; });
}
/* onData(v, old): önce yeterince yeni önbellek (varsa), ardından taze veri. old: taze veri gelmedi, bu zamandan kalan kayıt */
async function histGet(id, r, onData) {
  const k = hKey(id, r);
  let e = hMem[k];
  if (!e) { try { e = (await chrome.storage.local.get(k))[k]; } catch (x) {} if (e) hMem[k] = e; }
  const age = e ? Date.now() - e.t : Infinity;
  if (e && age < HSHOW) onData(e.v);
  if (age < HFRESH[r]) return;
  const v = await histFetch(id, r);
  if (v) onData(v); else if (e && age >= HSHOW) onData(e.v, e.t);
}
const cardRange = id => (id[0] === 'c' ? '1d' : '7d');
function loadHist() {
  if (!spark) return;
  for (const id of items) histGet(id, cardRange(id), (v, old) => { hist[id] = v.pts; histOld[id] = old; drawSpark(id, true); });
}
setInterval(loadHist, 120000);

/* ---------- üst durum ve portföy şeridi ---------- */
function netState() {
  if (!navigator.onLine) return 'off';
  if (items.length && Date.now() - startT > 12000 && (!lastAny || Date.now() - lastAny > 90000)) {
    const errs = cSyms().some(s => fbErr.has(s)) || items.some(i => i[0] === 'f' && fd[i] && fd[i].err);
    if (errs && !wsOk) return 'down';
  }
  return 'ok';
}
function paintNet() {
  const ns = netState(), el = $('#netBar'); if (!el) return ns;
  const hasLast = items.some(i => i[0] === 'c' ? cd[split(i).join('/')] && cd[split(i).join('/')].stale : fd[i] && fd[i].q && fd[i].q.stale);
  if (ns === 'ok') el.hidden = true;
  else { el.querySelector('p').textContent = t(ns === 'off' ? 'netOff' : 'netDown') + ' ' + t(ns === 'off' ? (hasLast ? 'netLast' : 'netRetry') : (hasLast ? 'netLast2' : 'netRetry2')); el.hidden = false; }
  return ns;
}
addEventListener('online', () => { try { hreset(); } catch (e) {} stamp(); try { if (!ws || ws.readyState > 1) { back = 1000; connect(); } } catch (e) {} pollFx(); cryptoFallback(); });
addEventListener('offline', () => stamp());
setInterval(() => { if (page === 'app') stamp(); }, 5000);
function stamp() {
  $('#st').hidden = !items.length;
  const ns = paintNet();
  if (ns !== 'ok') { $('#stx').textContent = t(ns === 'off' ? 'stOff' : 'stDown') + (lastAny ? ' · ' + t('lastData', {t: timeText(new Date(lastAny))}) : ''); $('#st').className = 'st off'; return; }
  const parts = [];
  if (lastAny) parts.push(t('lastData', {t: timeText(new Date(lastAny))}));
  if (!wsOk && items.some(i => i[0] === 'c') && !Object.values(cd).some(d => d.src && d.src !== SRC.kraken)) parts.push(t('krConnecting'));
  $('#stx').textContent = parts.join(' · ') || t('connecting');
  $('#st').className = 'st ' + (lastAny ? 'ok' : 'wait');
}
let sumBusy = false;
async function portTotals() {
  const ids = items.filter(id => hold[id] && hold[id].q > 0);
  if (!ids.length) return null;
  const pu = await usdLive(pcur);
  if (!pu) return null;
  let val = 0, cost = 0, costOk = true, n = 0;
  const rows = {};
  for (const id of ids) {
    const v = midPrice(id); if (v == null) continue;
    const q = split(id)[1], u = await usdLive(q); if (!u) continue;
    const k = u / pu, h = hold[id];
    const value = h.q * v * k;
    val += value; n++;
    const c = h.c > 0 ? h.q * h.c * k : null;
    if (c == null) costOk = false; else cost += c;
    rows[id] = {value, cost: c};
  }
  return n ? {val, cost: costOk ? cost : null, rows} : null;
}
async function renderSum() {
  const el = $('#sum');
  if (!items.some(id => hold[id] && hold[id].q > 0)) { el.hidden = true; return; }
  if (sumBusy) return; sumBusy = true;
  try {
    const tt = await portTotals();
    if (!tt) { el.hidden = true; return; }
    const pnl = tt.cost != null ? tt.val - tt.cost : null;
    el.hidden = false;
    el.innerHTML = `<span class="sl">${esc(t('portTitle'))}</span><b>${esc(amount(pcur, tt.val))}</b>${pnl == null ? '' : `<span class="pill ${pnl > 0 ? 'up' : pnl < 0 ? 'dn' : 'fl'}">${pnl > 0 ? '+' : pnl < 0 ? '−' : ''}${esc(amount(pcur, Math.abs(pnl)))} · ${esc(pctText(tt.cost ? pnl / tt.cost * 100 : 0))}</span>`}`;
  } finally { sumBusy = false; }
}
$('#sum').onclick = () => openSet('port');
const sumSoon = debounce(() => renderSum(), 700);
setInterval(() => { if (page === 'app') renderSum(); }, 5000);

/* ---------- rozet (tek yıldız varsa popup açıkken anlık besler) ---------- */
let badgeT = 0;
function pushBadge(id, force) {
  if (badges.length !== 1 || id !== badges[0] || (!force && Date.now() - badgeT < 1000)) return;
  let info = null;
  if (id[0] === 'c') { const d = cd[split(id).join('/')]; if (d && !d.stale) info = {id, v: d.last, pct: d.pct, pctKey: 'h24'}; }
  else { const st = fd[id]; if (st && st.q && !st.q.stale) info = {id, v: st.q.mid ? st.q.bid : st.q.ask, pct: fxPct(id, st.q), pctKey: 'vsY'}; }
  if (info) { badgeT = Date.now(); paintBadge(info); }
}

/* ---------- Kraken WebSocket + yedek kripto kaynakları ---------- */
const cSyms = () => items.filter(i => i[0] === 'c').map(i => i.slice(2));
function connect() {
  try { ws = new WebSocket(WS_URL); } catch (e) { return retry(); }
  ws.onopen = () => { wsOk = true; back = 1000; subd = new Set(); lastMsg = Date.now(); hmark('kraken', true); syncSubs(); for (const s of cSyms()) paintC(s); stamp(); };
  ws.onmessage = e => {
    lastMsg = Date.now();
    let m; try { m = JSON.parse(e.data); } catch (_) { return; }
    if (m.channel === 'ticker' && Array.isArray(m.data)) {
      for (const x of m.data) {
        const p = cd[x.symbol];
        cd[x.symbol] = {last: +x.last, pct: +x.change_pct, high: +x.high, low: +x.low, prev: p && !p.stale ? p.last : null, src: SRC.kraken, t: Date.now()};
        paintC(x.symbol); pushBadge('c:' + x.symbol);
      }
      lastAny = Date.now(); stamp();
    } else if (m.method === 'subscribe' && m.success === false && m.symbol) {
      bad.add(m.symbol); subd.delete(m.symbol); paintC(m.symbol); cryptoFallback();
    }
  };
  ws.onclose = () => { if (wsOk && navigator.onLine) hmark('kraken', false, 'ws closed'); wsOk = false; for (const s of cSyms()) paintC(s); stamp(); retry(); };
  ws.onerror = () => { try { ws.close(); } catch (_) {} };
}
function retry() { setTimeout(connect, back); back = Math.min(back * 2, 30000); }
function syncSubs() {
  if (!ws || ws.readyState !== 1) return;
  const want = new Set(cSyms());
  const add = [...want].filter(s => !subd.has(s) && !bad.has(s));
  const rem = [...subd].filter(s => !want.has(s));
  if (add.length) { ws.send(JSON.stringify({method: 'subscribe', params: {channel: 'ticker', symbol: add}})); add.forEach(s => subd.add(s)); }
  if (rem.length) { ws.send(JSON.stringify({method: 'unsubscribe', params: {channel: 'ticker', symbol: rem}})); rem.forEach(s => { subd.delete(s); delete cd[s]; }); }
}
setInterval(() => { if (ws && ws.readyState === 1 && subd.size && Date.now() - lastMsg > 30000) { try { ws.close(); } catch (_) {} } }, 10000);
/* WebSocket yoksa ya da Kraken çifti tanımıyorsa: Coinbase Exchange -> Binance, 5 sn'de bir */
let fbBusy = false;
const fbErr = new Set();
async function cryptoFallback() {
  if (fbBusy) return; fbBusy = true;
  const need = cSyms().filter(s => bad.has(s) || (!wsOk && Date.now() - startT > 6000));
  await Promise.all(need.map(async s => {
    const [b, q] = s.split('/');
    const r = await cryptoQuote(b, q, 'alt');
    if (!r) { fbErr.add(s); paintC(s); }
    if (r) {
      fbErr.delete(s);
      const p = cd[s];
      cd[s] = {...r, prev: p && !p.stale ? p.last : null, t: Date.now()};
      lastAny = Date.now(); paintC(s); pushBadge('c:' + s);
    }
  }));
  fbBusy = false; stamp();
}
setInterval(cryptoFallback, 5000);

/* ---------- döviz & metal: 5 sn'de bir ---------- */
let fxBusy = false;
async function pollFx() {
  if (fxBusy) return; fxBusy = true;
  await Promise.all(items.filter(i => i[0] === 'f').map(async id => {
    const [a, b] = split(id);
    const q = await fxQuote(a, b);
    const st = fd[id] || (fd[id] = {});
    if (q) { st.prev = st.q && !st.q.stale ? (st.q.mid ? st.q.bid : st.q.ask) : null; st.q = q; st.t = Date.now(); st.err = false; st.none = false; lastAny = Date.now(); }
    else if (q === null) st.none = true;
    else {
      st.err = true;
      /* 15 sn'dir yeni fiyat yok: eldeki değer kendi saatiyle "son bilinen" olur */
      if (st.q && st.t && !st.q.stale && Date.now() - st.t > 15000) st.q = {...st.q, pct: fxPct(id, st.q), ts: st.t, stale: true};
    }
    paintF(id); pushBadge(id);
  }));
  fxBusy = false; stamp();
}
setInterval(pollFx, 5000);
const pollSoon = debounce(() => pollFx(), 400);
const kcStart = () => { if (trPack && items.some(id => isKC(split(id)[0]))) haremLive(() => pollSoon()); };

/* ================= DETAY ================= */
let det = null;
function openDet(id) {
  det = {id, range: '1d', h: null, note: ''};
  const [a, b] = split(id), fx = id[0] === 'f';
  const isPin = badges.includes(id);
  $('#det').innerHTML = `
    <div class="sh"><button class="ib ghost back" title="${esc(t('back'))}" aria-label="${esc(t('back'))}">${SVG_BACK}</button>${icon(id)}<div class="dtt"><div class="tt">${titleOf(id)}</div><div class="sub">${esc(nameOf(id))}</div></div></div>
    <div class="dwrap">
      <div class="dtop"><div class="px big" id="dpx"><span class="na">-</span></div><div id="dch"></div></div>
      <div class="dmeta" id="dmeta"></div>
      <div class="seg2" role="radiogroup" id="rng">${['1d', '1w', '1m'].map(r => `<button role="radio" data-r="${r}" aria-checked="${r === '1d'}">${esc(t('r' + r))}</button>`).join('')}</div>
      <div class="chart" id="chart"><div class="cv"></div><div class="ctip" hidden></div><div class="cnote"></div></div>
      <div class="stats" id="dstats"></div>
      <div class="acts">
        <button class="a" id="dAlert">${SVG_BELL}<span>${esc(t('setAlert'))}</span></button>
        <button class="a" id="dConv">${SVG_CONV}<span>${esc(t('convert'))}</span></button>
        <button class="a${isPin ? ' on' : ''}" id="dPin" aria-pressed="${isPin}">${SVG_STAR}<span>${esc(t(isPin ? 'pinned' : 'addPin'))}</span></button>
        <button class="a" id="dCsv">${esc(t('csvChart'))}</button>
      </div>
    </div>`;
  showPage('det');
  $('#rng').onclick = e => { const b2 = e.target.closest('[data-r]'); if (!b2) return; det.range = b2.dataset.r; $('#rng').querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b2)); loadDetHist(); };
  $('#dAlert').onclick = () => openSet('al', {item: id});
  $('#dConv').onclick = () => openConv({from: a, to: b, amt: 1});
  $('#dCsv').onclick = () => { if (det.pts) csvDownload(`ratedeck-${itemLabel(id).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${det.range}`, [t('colTime'), `${t('colPrice')} (${b})`], det.pts.map(([ts, v]) => [localTime(ts), v])); };
  $('#dPin').onclick = () => { togglePin(id); const on = badges.includes(id); const bt = $('#dPin'); bt.classList.toggle('on', on); bt.setAttribute('aria-pressed', on); bt.querySelector('span').textContent = t(on ? 'pinned' : 'addPin'); };
  const cv = $('#chart');
  cv.addEventListener('pointermove', e => chartHover(e));
  cv.addEventListener('pointerleave', () => { const tp = cv.querySelector('.ctip'); tp.hidden = true; const g = cv.querySelector('.hov'); if (g) g.remove(); });
  paintDet();
  loadDetHist();
}
async function loadDetHist() {
  const {id, range} = det;
  const mine = () => det && det.id === id && det.range === range;
  det.h = null; det.note = '';
  $('#chart .cv').innerHTML = `<div class="cload">${esc(t('loading'))}</div>`;
  let got = false;
  const show = (v, old, note = '') => {
    if (!mine()) return;
    got = true; det.h = v; det.old = old;
    det.note = [note, old && t('histOld', {t: dateTimeText(new Date(old))}), v.tok && t('histTok')].filter(Boolean).join(' · ');
    drawDet();
    if (range === cardRange(id)) { hist[id] = v.pts; histOld[id] = old; drawSpark(id, true); }
  };
  await histGet(id, range, show);
  if (!got && mine() && id[0] === 'f' && range === '1d') await histGet(id, '1w', (v, old) => show(v, old, t('intradayNA')));
  if (!got && mine()) drawDet();
}
function drawDet() {
  const cv = $('#chart .cv'); if (!cv) return;
  const h = det.h;
  $('#chart .cnote').textContent = det.note;
  if (!h || !h.pts || h.pts.length < 2) { cv.innerHTML = `<div class="cload">${esc(t(netState() === 'ok' ? 'noHist' : 'noHistOff'))}</div>`; paintDetStats(); return; }
  let pts = h.pts.slice();
  const live = midPrice(det.id);
  if (!det.old && live != null && freshMid(det.id) != null) {
    if (det.id[0] === 'c') pts = liveSeries(pts, live, true);
    else {
      /* vadeli kontrat ve yedek kaynak geçmişi canlı fiyattan biraz farklıdır: seriyi oranla kaydır, şekil değişmez */
      const lastH = pts[pts.length - 1][1], k = live / lastH;
      if (h.fut && Math.abs(k - 1) < 0.03) pts = pts.map(([ts, v]) => [ts, v * k]);
      pts.push([Date.now(), live]);
    }
  }
  det.pts = pts;
  const s = pts.map(p => p[1]), W = cv.clientWidth || 560, H = cv.clientHeight || 200;
  const up = s[s.length - 1] >= s[0];
  cv.innerHTML = svgMarkup(s, W, H, 10, up ? 'var(--up)' : 'var(--dn)') +
    `<span class="ax hi">${esc(axFmt(Math.max(...s), s))}</span><span class="ax lo">${esc(axFmt(Math.min(...s), s))}</span>` +
    `<span class="ax t0">${esc(tsText(pts[0][0]))}</span><span class="ax t1">${esc(tsText(pts[pts.length - 1][0]))}</span>`;
  paintDetStats();
}
const axFmt = (v, s) => { const rg = Math.max(...s) - Math.min(...s); const d = rg > 0 ? Math.min(8, Math.max(0, Math.ceil(-Math.log10(rg)) + 2)) : 2; return fmt(v, Math.max(d, v < 1 ? cdecBasic(v) : 0)); };
const tsText = ts => (det && det.range === '1d' ? new Date(ts).toLocaleTimeString(locale(), {hour: '2-digit', minute: '2-digit'}) : new Date(ts).toLocaleDateString(locale(), {day: 'numeric', month: 'short'}));
function chartHover(e) {
  if (!det || !det.pts) return;
  const cv = $('#chart .cv'), rect = cv.getBoundingClientRect();
  const x = e.clientX - rect.left, n = det.pts.length;
  const i = Math.max(0, Math.min(n - 1, Math.round(x / (rect.width - 3) * (n - 1))));
  const s = det.pts.map(p => p[1]), c = svgChart(s, rect.width, rect.height, 10);
  const svg = cv.querySelector('svg'); if (!svg) return;
  let g = svg.querySelector('.hov');
  if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'hov'); svg.appendChild(g); }
  g.innerHTML = `<line x1="${c.X(i)}" x2="${c.X(i)}" y1="0" y2="${rect.height}" style="stroke:var(--mut2);stroke-dasharray:3 3;vector-effect:non-scaling-stroke"/><circle cx="${c.X(i)}" cy="${c.Y(s[i])}" r="3.5" style="fill:var(--ink)"/>`;
  const tp = $('#chart .ctip'), [, q] = split(det.id);
  tp.hidden = false;
  tp.textContent = `${money(q, s[i])} · ${new Date(det.pts[i][0]).toLocaleString(locale(), {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'})}`;
  const tw = tp.offsetWidth;
  tp.style.left = Math.max(0, Math.min(rect.width - tw, c.X(i) - tw / 2)) + 'px';
}
function paintDet() {
  if (!det || page !== 'det') return;
  const id = det.id, [a, b] = split(id), el = $('#dpx'); if (!el) return;
  const v = curPrice(id);
  if (v == null) return;
  setPx(el, b, v, id[0] === 'c' ? cdec(v, `${a}/${b}`) : fxdec(v));
  let meta = '', ch = '';
  if (id[0] === 'c') {
    const d = cd[`${a}/${b}`];
    ch = d.pct == null ? '' : `${esc(t('h24'))} ${pill(d.pct)}`;
    if (d.high > 0) meta = `${esc(t('range24'))}: ${esc(money(b, d.low))} – ${esc(money(b, d.high))}`;
  } else {
    const q = fd[id].q, p = fxPct(id, q);
    ch = p == null ? '' : `${esc(t('vsY'))} ${pill(p)}`;
    meta = q.mid ? esc(t('mid')) : `${esc(t('bid'))} ${esc(money(b, q.bid))} · ${esc(t('ask'))} ${esc(money(b, q.ask))}`;
  }
  const sd = id[0] === 'c' ? cd[`${a}/${b}`] : fd[id] && fd[id].q, stl = sd && sd.stale;
  $('#dch').innerHTML = ch;
  $('#dmeta').innerHTML = stl ? `<span class="stl">${esc(t('tipLastKnown', {t: dateTimeText(new Date(id[0] === 'c' ? sd.t : sd.ts))}))}</span>` : meta;
  el.classList.toggle('stale', !!stl);
  if (det.h && det._last !== v && Date.now() - (det._dt || 0) > 3000) { det._last = v; det._dt = Date.now(); drawDet(); }
  else paintDetStats();
}
function paintDetStats() {
  const id = det.id, [a, b] = split(id), box = $('#dstats'); if (!box) return;
  const rows = [];
  const pts = det.pts && det.h ? det.pts : null;
  if (pts) {
    const s = pts.map(p => p[1]), first = s[0], last = s[s.length - 1];
    rows.push([t('open'), money(b, first)], [t('high'), money(b, Math.max(...s))], [t('low'), money(b, Math.min(...s))], [t('change'), pctText((last / first - 1) * 100)]);
  }
  if (id[0] === 'f' && fd[id] && fd[id].q && !fd[id].q.mid) { const q = fd[id].q; rows.push([t('spread'), `${money(b, q.ask - q.bid)} · ${pctText((q.ask - q.bid) / q.ask * 100)}`]); }
  const src = id[0] === 'c' ? (cd[`${a}/${b}`] || {}).src : fd[id] && fd[id].q ? srcLabel(fd[id].q) : '';
  if (src) rows.push([t('source'), src]);
  if (det.h) rows.push([t('histSrc'), det.h.src + (det.h.daily ? ' · ' + t('dailyRate') : '') + (det.h.proxy ? ' · ' + t('proxyHist') : '')]);
  const h = hold[id], v = midPrice(id);
  if (h && h.q > 0 && v != null) rows.push([t('value'), `${fmt(h.q, h.q % 1 ? 4 : 0)} ${unitShort(a)} = ${amount(b, h.q * v)}`]);
  box.innerHTML = rows.map(([k, val]) => `<div><span>${esc(k)}</span><b>${esc(val)}</b></div>`).join('');
}

/* ================= ÇEVİRİCİ ================= */
let conv = {amt: 1, from: 'USD', to: 'EUR'};
try { const c = (await chrome.storage.local.get('convLast')).convLast; if (c && c.from && c.to) conv = {...conv, ...c}; } catch (e) {}
function unitList() {
  const board = [...new Set(items.flatMap(id => split(id)))];
  const cryptos = [...new Set([...items.filter(i => i[0] === 'c').map(i => split(i)[0]), ...POP.slice(0, 20)])].filter(c => !isFx(c));
  const fiats = (fxList ? fxList.fiat.map(f => f.id) : ['USD', 'EUR', 'GBP', 'CHF', 'JPY', 'CNY', 'TRY', 'CAD', 'AUD']).filter(c => !METALS[c]);
  return {board, cryptos, fiats, metals: Object.keys(METALS)};
}
function unitOptions(sel) {
  const u = unitList();
  const o = c => `<option value="${esc(c)}"${c === sel ? ' selected' : ''}>${esc(c.length > 4 && METALS[c] ? unitShort(c) : c)} · ${esc(unitName(c))}</option>`;
  const grp = (k, arr) => `<optgroup label="${esc(t(k))}">${arr.map(o).join('')}</optgroup>`;
  const all = new Set([...u.board, ...u.cryptos, ...u.fiats, ...u.metals]);
  const extra = all.has(sel) ? '' : o(sel);
  return extra + grp('grpBoard', u.board) + grp('grpFiat', u.fiats) + grp('grpMetal', u.metals) + grp('grpCrypto', u.cryptos);
}
function openConv(init) {
  if (init) conv = {...conv, ...init};
  if (!conv.to || conv.to === conv.from) conv.to = conv.from === 'USD' ? (LANG === 'tr' ? 'TRY' : 'EUR') : 'USD';
  const back = body.classList.contains('win') && !items.length ? '' : `<button class="ib ghost back" title="${esc(t('back'))}" aria-label="${esc(t('back'))}">${SVG_BACK}</button>`;
  $('#conv').innerHTML = `
    <div class="sh">${back}<h2>${esc(t('conv'))}</h2></div>
    <div class="cwrap">
      <label class="lbl" for="cAmt">${esc(t('amount'))}</label>
      <input class="srch big" id="cAmt" inputmode="decimal" autocomplete="off" value="${esc(fmt(conv.amt, conv.amt % 1 ? Math.min(8, String(conv.amt).split('.')[1].length) : 0))}">
      <div class="crow">
        <div><label class="lbl" for="cFrom">${esc(t('fromU'))}</label><select id="cFrom">${unitOptions(conv.from)}</select></div>
        <button class="ib swap" id="cSwap" title="${esc(t('swap'))}" aria-label="${esc(t('swap'))}">${SVG_SWAP}</button>
        <div><label class="lbl" for="cTo">${esc(t('toU'))}</label><select id="cTo">${unitOptions(conv.to)}</select></div>
      </div>
      <div class="rmrow"><span class="lbl">${esc(t('rateMode'))}</span>
        <div class="seg2" role="radiogroup" id="cMode">${['market', 'fee', 'manual'].map(m => `<button role="radio" data-cm="${m}" aria-checked="${cmode === m}">${esc(t('rm' + m[0].toUpperCase() + m.slice(1)))}</button>`).join('')}</div>
        <input id="cFee" inputmode="decimal" autocomplete="off" placeholder="${esc(t('feePct'))}" aria-label="${esc(t('feePct'))}" value="${cfee ? esc(fmt(cfee, 2)) : ''}">
        <input id="cMan" inputmode="decimal" autocomplete="off" aria-label="${esc(t('rmManual'))}">
      </div>
      <div class="cres" id="cRes"><span class="na">-</span></div>
      <div class="crate" id="cRate"></div>
      <div class="crate" id="cMkt"></div>
      <div class="sec">${esc(t('others'))}</div>
      <div id="cOthers"></div>
    </div>`;
  showPage('conv');
  const inp = $('#cAmt');
  const upd = debounce(() => { const v = parseNum(inp.value); conv.amt = v > 0 ? v : 0; calcConv(); }, 150);
  inp.oninput = upd;
  $('#cFrom').onchange = e => { conv.from = e.target.value; calcConv(); };
  $('#cTo').onchange = e => { conv.to = e.target.value; calcConv(); };
  $('#cSwap').onclick = () => { [conv.from, conv.to] = [conv.to, conv.from]; $('#cFrom').value = conv.from; $('#cTo').value = conv.to; calcConv(); };
  $('#cMode').onclick = e => { const b = e.target.closest('[data-cm]'); if (!b) return; cmode = b.dataset.cm; save({cmode}); $('#cMode').querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)); calcConv(); };
  $('#cFee').oninput = debounce(() => { const v = parseNum($('#cFee').value); cfee = v > 0 ? v : 0; save({cfee}); calcConv(); }, 300);
  $('#cMan').oninput = debounce(() => { const v = parseNum($('#cMan').value), k = `${conv.from}>${conv.to}`; if (v > 0) cman[k] = v; else delete cman[k]; save({cman}); calcConv(); }, 300);
  setTimeout(() => { inp.focus(); inp.select(); }, 30);
  calcConv();
  if (!fxList) loadFxList().then(() => { if (page === 'conv') { $('#cFrom').innerHTML = unitOptions(conv.from); $('#cTo').innerHTML = unitOptions(conv.to); } });
}
let convSeq = 0;
async function calcConv() {
  const seq = ++convSeq, {amt, from, to} = conv;
  try { chrome.storage.local.set({convLast: {from, to}}); } catch (e) {}
  const [uf, ut] = await Promise.all([usdLive(from), usdLive(to)]);
  if (seq !== convSeq || page !== 'conv') return;
  if (!uf || !ut) { $('#cRes').innerHTML = `<span class="na">${esc(t('convNA'))}</span>`; $('#cRate').textContent = ''; $('#cOthers').innerHTML = ''; return; }
  const market = uf / ut, key = `${from}>${to}`;
  $('#cFee').hidden = cmode !== 'fee'; $('#cMan').hidden = cmode !== 'manual';
  const manIn = $('#cMan');
  manIn.placeholder = t('manualRate', {a: unitShort(from), b: unitShort(to)});
  if (cmode === 'manual' && document.activeElement !== manIn) manIn.value = cman[key] ? fmt(cman[key], fxdec(cman[key])) : '';
  const rate = cmode === 'fee' && cfee > 0 ? market * (1 + cfee / 100) : cmode === 'manual' && cman[key] > 0 ? cman[key] : market;
  const res = amt * rate;
  const dec = v => (isFx(to) ? fxdec(v) : cdecBasic(v));
  $('#cMkt').textContent = rate !== market ? t('marketRate', {v: `1 ${unitShort(from)} = ${fmt(market, dec(market))} ${unitShort(to)} · ${fmt(amt * market, amtDec(to, amt * market))} ${unitShort(to)}`}) : '';
  $('#cRes').innerHTML = `<span class="i">${esc(fmt(res, amtDec(to, res)))}</span> <span class="u">${esc(unitShort(to))}</span>`;
  $('#cRate').textContent = t('rateLine', {a: unitShort(from), v: `${fmt(rate, dec(rate))} ${unitShort(to)}`});
  const others = [...new Set([...items.flatMap(id => split(id)), 'USD', 'EUR', 'TRY', 'XAUG', 'BTC'])].filter(c => c !== from && c !== to && !isKC(c)).slice(0, 8);
  const vals = await Promise.all(others.map(usdLive));
  if (seq !== convSeq) return;
  $('#cOthers').innerHTML = others.map((c, i) => vals[i] ? `<div class="row">${icU(c)}<div class="tx"><div class="tt">${esc(unitShort(c))}</div><div class="sub">${esc(unitName(c))}</div></div><b class="cv2">${esc(fmt(amt * uf / vals[i], amtDec(c, amt * uf / vals[i])))}</b></div>` : '').join('');
}
$('#openConv').onclick = () => openConv();

/* ================= AYARLAR ================= */
const pb = $('#pb');
let tab = 'c', quote = 'USD', alPre = null;
const qv = {c: '', f: ''};
function openSet(tb, opt) { if (opt && opt.item) alPre = opt.item; showPage('set'); showTab(tb || tab); }
$('#openSet').onclick = () => openSet();
document.querySelectorAll('.tab').forEach(b => b.onclick = () => showTab(b.dataset.tab));

$('#openTab').onclick = () => { chrome.tabs.create({url: chrome.runtime.getURL('popup.html#full')}); window.close(); };
document.querySelectorAll('#viewSeg button').forEach(b => b.onclick = () => setView(b.dataset.view));
function setView(v) { if (v === view) return; view = v; save({view}); applyLook(); renderGrid(); if (page === 'set' && tab === 'v') renderList(); }

let fxList = null;
async function loadFxList() {
  const cur = await cbCurrencies();
  const metals = Object.keys(METALS).map(k => ({id: k, metal: true}));
  let fiat = cur ? cur.filter(c => !METALS[c.id]).map(c => ({id: c.id, en: c.name})) : null;
  if (!fiat) { /* Coinbase listesi yoksa: currency-api'deki kodlar ∩ tarayıcının ISO para birimi listesi */
    let codes = [];
    try { const j = await capiLatest(); codes = Object.keys(j.usd).map(x => x.toUpperCase()).filter(c => fiatSet().has(c) && !METALS[c] && !/^X[A-Z]{2}$/.test(c)); } catch (e) {}
    codes = [...new Set(['USD', 'EUR', 'GBP', 'CHF', 'JPY', 'CNY', 'TRY', 'CAD', 'AUD', ...codes])];
    fiat = codes.map(id => ({id, en: curName(id)}));
  }
  const top = ['USD', 'EUR', 'GBP', 'CHF', 'JPY', 'CNY', 'TRY', 'CAD', 'AUD'];
  fiat.sort((x, y) => (top.includes(x.id) ? top.indexOf(x.id) : 99) - (top.includes(y.id) ? top.indexOf(y.id) : 99) || x.id.localeCompare(y.id));
  fxList = {metals, fiat};
}
const fiatOptions = sel => (fxList ? fxList.fiat : [{id: 'USD'}, {id: 'EUR'}, {id: 'TRY'}]).map(c => `<option value="${esc(c.id)}"${c.id === sel ? ' selected' : ''}>${esc(c.id)}</option>`).join('');

function showTab(tb) {
  tab = tb;
  document.querySelectorAll('.tab').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tb));
  const act = document.querySelector(`.tab[data-tab="${tb}"]`); if (act) act.scrollIntoView({block: 'nearest', inline: 'nearest'});

  if (tb !== 'c' && tb !== 'f') { pb.innerHTML = '<div id="list"></div>'; renderList(); return; }
  const ph = t(tb === 'c' ? 'phCrypto' : 'phFx');
  const sub = tb === 'f'
    ? `<div class="qrow"><label for="fxq">${esc(t('quote'))}</label><select id="fxq"></select><span>${esc(t('quoteHint'))}</span></div>`
    : '<div class="chips" id="chips"></div>';
  pb.innerHTML = `<input class="srch" id="q" type="search" autocomplete="off" placeholder="${esc(ph)}" value="${esc(qv[tb])}">${sub}<div id="list"></div>`;
  const q = $('#q');
  q.oninput = () => { qv[tb] = q.value; renderList(); };
  if (tb === 'c' && !pairs) loadPairs();
  if (tb === 'f') {
    const fill = () => { const sel = $('#fxq'); if (!sel) return; sel.innerHTML = fiatOptions(fxq); sel.onchange = () => { fxq = sel.value; save({fxq}); renderList(); }; };
    if (!fxList) loadFxList().then(() => { fill(); if (tab === 'f') renderList(); }); else fill();
  }
  renderList();
  setTimeout(() => q.focus(), 30);
}

function loadPairs() {
  if (pairsSt === 'loading') return;
  pairsSt = 'loading';
  let w, done = false;
  const fail = () => { if (done) return; done = true; pairsSt = 'err'; try { w.close(); } catch (_) {} if (tab === 'c') renderList(); };
  const to = setTimeout(fail, 15000);
  try { w = new WebSocket(WS_URL); } catch (e) { clearTimeout(to); return fail(); }
  w.onopen = () => w.send(JSON.stringify({method: 'subscribe', params: {channel: 'instrument', snapshot: true}}));
  w.onmessage = e => {
    let m; try { m = JSON.parse(e.data); } catch (_) { return; }
    if (m.channel === 'instrument' && m.type === 'snapshot' && m.data) {
      done = true; clearTimeout(to);
      pairs = new Map((m.data.pairs || []).filter(p => p.status !== 'delisted').map(p => [p.symbol, p]));
      pairsSt = 'ok'; try { w.close(); } catch (_) {}
      if (page === 'set' && tab === 'c') renderList();
      for (const s of cSyms()) paintC(s);
    }
  };
  w.onerror = () => { clearTimeout(to); fail(); };
}

const row = (ic, title, sub, btn) => `<div class="row">${ic}<div class="tx"><div class="tt">${title}</div><div class="sub">${esc(sub)}</div></div>${btn}</div>`;
const addBtn = (id, off) => items.includes(id) ? `<button class="a" disabled>${esc(t('added'))}</button>` : off ? `<button class="a" disabled>${esc(t('same'))}</button>` : `<button class="a add" data-add="${esc(id)}">${esc(t('add'))}</button>`;

function renderList() {
  const list = $('#list'); if (!list) return;
  ({c: renderCrypto, f: renderFx, p: renderBoard, port: renderPort, al: renderAlerts, v: renderLook, src: renderSrc, bk: renderBackup}[tab] || renderLook)(list);
}

function renderCrypto(list) {
  const chips = $('#chips');
  if (pairsSt === 'err') { chips.innerHTML = ''; list.innerHTML = `<div class="note">${esc(t('pairsFail'))} <button class="a" data-retry>${esc(t('retry'))}</button></div>`; return; }
  if (!pairs) { chips.innerHTML = ''; list.innerHTML = `<div class="note">${esc(t('loadingPairs'))}</div>`; return; }
  const cnt = {}; for (const p of pairs.values()) cnt[p.quote] = (cnt[p.quote] || 0) + 1;
  const qs = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 7);
  chips.innerHTML = `<button class="chip mv ${mvMode ? 'on' : ''}" data-mv="1">↕ ${esc(t('movers'))}</button>` + [...qs, 'ALL'].map(x => `<button class="chip ${!mvMode && quote === x ? 'on' : ''}" data-q="${esc(x)}">${x === 'ALL' ? esc(t('all')) : esc(x)}</button>`).join('');
  if (mvMode) { renderMovers(list); return; }
  const q = norm(qv.c.trim());
  let res = [...pairs.values()].filter(p => quote === 'ALL' || p.quote === quote);
  res = q ? res.filter(p => norm(p.base).includes(q) || norm(p.symbol).includes(q) || norm(CN[p.base] || '').includes(q)) : res.filter(p => POP.includes(p.base));
  const rank = p => (q && norm(p.base) === q ? -1000 : 0) + (POP.includes(p.base) ? POP.indexOf(p.base) : 500);
  res.sort((a, b) => rank(a) - rank(b) || a.base.localeCompare(b.base) || a.quote.localeCompare(b.quote));
  const total = res.length; res = res.slice(0, 60);
  list.innerHTML = res.length
    ? res.map(p => row(icC(p.base), `${esc(p.base)}<span> / ${esc(p.quote)}</span>`, CN[p.base] || p.base, addBtn('c:' + p.symbol))).join('') + (total > 60 ? `<div class="note">${esc(t('firstN', {n: 60, total}))}</div>` : '')
    : `<div class="note">${esc(t('noResults'))}</div>`;
}

let mvMode = false, mvData = null, mvSt = 'idle';
function renderMovers(list) {
  if (mvSt !== 'ok' && mvSt !== 'loading') {
    mvSt = 'loading';
    movers().then(r => { mvData = r; mvSt = r ? 'ok' : 'err'; if (page === 'set' && tab === 'c' && mvMode) renderList(); });
  }
  if (mvSt === 'loading') { list.innerHTML = `<div class="note">${esc(t('loadingMovers'))}</div>`; return; }
  if (!mvData) { list.innerHTML = `<div class="note">${esc(t('moversFail'))} <button class="a" data-mvretry>${esc(t('retry'))}</button></div>`; return; }
  const q = norm(qv.c.trim());
  const rows = mvData.rows.filter(x => !q || norm(x.base).includes(q) || norm(CN[x.base] || '').includes(q));
  const byPct = rows.slice().sort((a, b) => b.pct - a.pct);
  const r = x => row(icC(x.base), `${esc(x.base)}<span> / USD</span>`, `${CN[x.base] || x.base} · $${fmt(x.last, cdecBasic(x.last))}`, `${pill(x.pct)} ${addBtn(`c:${x.base}/USD`)}`);
  const basis = mvData.basis === 'today' ? ` · ${t('basisToday')}` : '';
  list.innerHTML = `<div class="note" style="padding:6px 4px">${esc(t('moversSrc', {s: mvData.src}))}${esc(basis)}</div>
    <div class="sec">${esc(t('gainers'))}</div>${byPct.slice(0, 10).map(r).join('')}
    <div class="sec">${esc(t('losers'))}</div>${byPct.slice(-10).reverse().map(r).join('')}`;
}

function renderFx(list) {
  if (!fxList) { list.innerHTML = `<div class="note">${esc(t('loadingList'))}</div>`; return; }
  const q = norm(qv.f.trim());
  const hitM = c => !q || norm(c.id).includes(q) || norm(`${metalTitle(c.id)} ${metalSub(c.id)} ${t('metalWord')}`).includes(q);
  const hitF = c => !q || norm(c.id).includes(q) || norm(curName(c.id, c.en)).includes(q) || norm(c.en).includes(q);
  const ms = fxList.metals.filter(hitM), fs = fxList.fiat.filter(hitF);
  const mrow = c => row(icF(c.id), `${esc(metalTitle(c.id))}<span> / ${esc(fxq)}</span>`, metalSub(c.id), addBtn(`f:${c.id}/${fxq}`));
  const frow = c => row(icF(c.id), `${esc(c.id)}<span> / ${esc(fxq)}</span>`, curName(c.id, c.en), addBtn(`f:${c.id}/${fxq}`, c.id === fxq));
  const kcG = trPack ? Object.keys(KC_GOLD).filter(k => !q || norm(`${k} ${KC_GOLD[k].t} ${KC_GOLD[k].n} ${kcName(k)} kapalicarsi grand bazaar altin gold`).includes(q)) : [];
  const kcF = trPack ? KC_FX.map(c => 'KC' + c).filter(k => !q || norm(`${k.slice(2)} ${curName(k.slice(2))} kapalicarsi doviz`).includes(q)) : [];
  const krow = k => row(icF(k), `${esc(fxTitle(k))}<span> / TRY</span>`, fxSub(k), addBtn(`f:${k}/TRY`));
  list.innerHTML = (kcG.length ? `<div class="sec">${esc(t('secKcGold'))}</div>` + kcG.map(krow).join('') : '')
    + (kcF.length ? `<div class="sec">${esc(t('secKcFx'))}</div>` + kcF.map(krow).join('') : '')
    + (ms.length ? `<div class="sec">${esc(t('secMetals'))}</div>` + ms.map(mrow).join('') : '')
    + (fs.length ? `<div class="sec">${esc(t('secCur'))}</div>` + fs.slice(0, 80).map(frow).join('') : '')
    + (!ms.length && !fs.length && !kcG.length && !kcF.length ? `<div class="note">${esc(t('noResults'))}</div>` : '');
}

function renderBoard(list) {
  const sb = v => `<button role="radio" data-sort="${v}" aria-checked="${sortBy === v}">${esc(t('sort' + v[0].toUpperCase() + v.slice(1)))}</button>`;
  list.innerHTML = `<div class="sortrow"><span class="lbl">${esc(t('sort'))}</span><div class="seg2" role="radiogroup">${sb('manual')}${sb('desc')}${sb('asc')}${sb('name')}</div></div>
  <div class="brd">${items.length ? items.map((id, i) => {
    const on = badges.includes(id);
    return `<div class="row" draggable="true" data-i="${i}">
      <button class="hdl" data-h="${i}" title="${esc(t('drag'))}" aria-label="${esc(t('drag'))}">${SVG_GRIP}</button>
      ${icon(id)}<div class="tx"><div class="tt">${titleOf(id)}</div><div class="sub">${esc(nameOf(id))}</div></div>
      <button class="ic2${on ? ' on' : ''}" data-pin="${i}" aria-pressed="${on}" title="${esc(t(on ? 'unpin' : 'pin'))}" aria-label="${esc(t(on ? 'unpin' : 'pin'))}">${SVG_STAR}</button>
      <button class="ic2" data-rm="${i}" title="${esc(t('remove'))}" aria-label="${esc(t('remove'))}">${SVG_X}</button>
    </div>`;
  }).join('') : `<div class="note">${esc(t('emptyBoard'))}</div>`}</div>
  <div class="ft2"><span class="note">${esc(t('boardHint'))} ${esc(t('sortHint'))}</span><button class="a" data-reset>${esc(t('reset'))}</button></div>`;
}

/* ---------- portföy ---------- */
function renderPort(list) {
  const numVal = v => (v > 0 ? fmt(v, v % 1 ? Math.min(8, String(v).split('.')[1].length) : 0) : '');
  list.innerHTML = `
    <div class="grp sw"><h3><label for="pcurSel">${esc(t('pcur'))}</label></h3><select id="pcurSel">${fiatOptions(pcur)}</select></div>
    <div class="ptot" id="ptot"></div>
    <div class="ptab">${items.map(id => {
      const [a, b] = split(id), h = hold[id] || {};
      return `<div class="prow" data-pid="${esc(id)}">
        <div class="pid">${icon(id)}<div class="tx"><div class="tt">${titleOf(id)}</div><div class="sub" data-pv></div></div></div>
        <label><span>${esc(t('qty'))} (${esc(unitShort(a))})</span><input inputmode="decimal" data-hq value="${esc(numVal(h.q))}" placeholder="0"></label>
        <label><span>${esc(t('cost'))} (${esc(b)})</span><input inputmode="decimal" data-hc value="${esc(numVal(h.c))}" placeholder="-"></label>
      </div>`;
    }).join('')}</div>
    <div class="ft2"><p class="note">${esc(t('portHint'))}</p><button class="a" id="portCsv">${esc(t('csvPort'))}</button></div><span class="err" id="portErr"></span>`;
  $('#portCsv').onclick = async () => {
    const tt = await portTotals();
    const rows = tt ? items.filter(id => tt.rows[id]).map(id => { const [a, b] = split(id), h = hold[id], x = tt.rows[id]; return [itemLabel(id), h.q, h.c || '', midPrice(id), b, x.value, pcur, x.cost != null ? x.value - x.cost : '']; }) : [];
    if (!csvDownload('ratedeck-portfolio', [t('colItem'), t('qty'), t('cost'), t('colPrice'), t('colCur'), t('value'), t('pcur'), t('pnl')], rows)) $('#portErr').textContent = t('csvEmpty');
  };
  if (!fxList) loadFxList().then(() => { const s = $('#pcurSel'); if (s) s.innerHTML = fiatOptions(pcur); });
  $('#pcurSel').onchange = e => { pcur = e.target.value; save({pcur}); paintPort(); renderSum(); };
  list.querySelectorAll('.prow input').forEach(inp => inp.addEventListener('input', debounce(() => {
    const r = inp.closest('.prow'), id = r.dataset.pid;
    const q = parseNum(r.querySelector('[data-hq]').value), c = parseNum(r.querySelector('[data-hc]').value);
    if (q > 0) hold[id] = {q, c: c > 0 ? c : 0}; else delete hold[id];
    save({hold}); paintPort(); renderSum();
  }, 400)));
  paintPort();
}
async function paintPort() {
  const box = $('#ptot'); if (!box) return;
  const tt = await portTotals();
  if (!tt) { box.innerHTML = `<p class="note">${esc(t('portEmpty'))}</p>`; }
  else {
    const pnl = tt.cost != null ? tt.val - tt.cost : null;
    box.innerHTML = `<div><span>${esc(t('total'))}</span><b>${esc(amount(pcur, tt.val))}</b></div>${pnl == null ? '' : `<div><span>${esc(t('pnl'))} <i class="pp ${pnl >= 0 ? 'u' : 'd'}">${esc(pctText(tt.cost ? pnl / tt.cost * 100 : 0))}</i></span><b class="${pnl >= 0 ? 'u' : 'd'}">${pnl >= 0 ? '+' : '−'}${esc(amount(pcur, Math.abs(pnl)))}</b></div>`}`;
  }
  document.querySelectorAll('.prow').forEach(r => {
    const id = r.dataset.pid, el = r.querySelector('[data-pv]'), x = tt && tt.rows[id];
    if (!x) { el.textContent = nameOf(id); el.className = 'sub'; return; }
    const pnl = x.cost != null ? x.value - x.cost : null;
    el.textContent = `${amount(pcur, x.value)}${pnl == null ? '' : `  ${pnl >= 0 ? '+' : '−'}${amount(pcur, Math.abs(pnl))}`}`;
    el.className = 'sub ' + (pnl == null ? '' : pnl >= 0 ? 'u' : 'd');
  });
}

/* ---------- alarmlar ---------- */
function alText(a) {
  if (a.op === 'pct') return pctText(a.v).replace('+', '±');
  return `${a.op === 'gt' ? '≥' : '≤'} ${priceText(a.item, a.v)}`;
}
function alStatus(a) {
  if (!a.on) return a.hit ? t('alHit', {t: new Date(a.hit).toLocaleString(locale(), {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'})}) : t('alOff');
  if (a.arm === false) return t('alWait');
  return t('alActive') + (a.hit ? ' · ' + t('alHit', {t: timeText(new Date(a.hit))}) : '');
}
function renderAlerts(list) {
  const pre = alPre && items.includes(alPre) ? alPre : items[0];
  alPre = null;
  list.innerHTML = `
    <p class="note" style="padding-top:0">${esc(t('alDesc'))}</p>
    <div class="alf">
      <label><span>${esc(t('alItem'))}</span><select id="alItem">${items.map(id => `<option value="${esc(id)}"${id === pre ? ' selected' : ''}>${esc(itemLabel(id))}</option>`).join('')}</select></label>
      <label><span>${esc(t('alCond'))}</span><select id="alOp"><option value="gt">${esc(t('alGt'))}</option><option value="lt">${esc(t('alLt'))}</option><option value="pct">${esc(t('alPct'))}</option></select></label>
      <label><span>${esc(t('alValue'))}</span><input id="alVal" inputmode="decimal" autocomplete="off"></label>
      <div class="seg2" role="radiogroup" id="alRep"><button role="radio" data-rep="0" aria-checked="true">${esc(t('alOnce'))}</button><button role="radio" data-rep="1" aria-checked="false">${esc(t('alRep'))}</button></div>
      <button class="a add" id="alAdd">${SVG_BELL}<span>${esc(t('alAdd'))}</span></button>
      <span class="err" id="alErr"></span>
    </div>
    <div class="sec">${esc(t('tabAlerts'))}</div>
    <div id="alList"></div>
    <div class="ft2"><span class="err" id="alCsvErr"></span><button class="a" id="alCsv">${esc(t('csvAlerts'))}</button></div>`;
  $('#alCsv').onclick = async () => {
    let log = [];
    try { log = (await chrome.storage.local.get({alog: []})).alog || []; } catch (e) {}
    const rows = log.slice().reverse().map(x => [localTime(x.t), itemLabel(x.item), x.op === 'pct' ? '±%' : x.op === 'gt' ? '≥' : '≤', x.v, x.price, x.pct != null ? +x.pct.toFixed(2) : '']);
    if (!csvDownload('ratedeck-alert-history', [t('colTime'), t('colItem'), t('colCond'), t('colTarget'), t('colPrice'), t('colChange')], rows)) $('#alCsvErr').textContent = t('csvEmpty');
  };
  const prefill = () => {
    const id = $('#alItem').value, op = $('#alOp').value, v = curPrice(id);
    $('#alVal').value = op === 'pct' ? fmt(2, 2) : v != null ? fmt(v, id[0] === 'c' ? cdecBasic(v) : fxdec(v)) : '';
  };
  $('#alItem').onchange = prefill; $('#alOp').onchange = prefill; prefill();
  $('#alRep').onclick = e => { const b = e.target.closest('[data-rep]'); if (!b) return; $('#alRep').querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)); };
  $('#alAdd').onclick = () => {
    const v = parseNum($('#alVal').value);
    if (!(v > 0)) { $('#alErr').textContent = t('alInvalid'); return; }
    $('#alErr').textContent = '';
    const rep = $('#alRep [aria-checked="true"]').dataset.rep === '1';
    alerts.push({id: 'a' + Date.now().toString(36), item: $('#alItem').value, op: $('#alOp').value, v, rep, on: true, arm: true, hit: null});
    save({alerts}); paintAlerts();
  };
  paintAlerts();
}
function paintAlerts() {
  const box = $('#alList'); if (!box) return;
  box.innerHTML = alerts.length ? alerts.map(a => `<div class="row al${a.on ? '' : ' off'}">${items.includes(a.item) ? icon(a.item) : '<span class="ic"></span>'}
      <div class="tx"><div class="tt">${esc(itemLabel(a.item))} <span>${esc(alText(a))}</span></div><div class="sub">${esc(alStatus(a))} · ${esc(t(a.rep ? 'alRep' : 'alOnce'))}</div></div>
      <button class="tg" role="switch" aria-checked="${!!a.on}" data-alt="${esc(a.id)}" title="${esc(t('alToggle'))}" aria-label="${esc(t('alToggle'))}"></button>
      <button class="ic2" data-ald="${esc(a.id)}" title="${esc(t('alDel'))}" aria-label="${esc(t('alDel'))}">${SVG_X}</button></div>`).join('')
    : `<div class="note">${esc(t('alEmpty'))}</div>`;
}
chrome.storage.onChanged.addListener((ch, area) => {
  if (area === 'local' && ch.alerts && Array.isArray(ch.alerts.newValue)) { alerts = ch.alerts.newValue; if (page === 'set' && tab === 'al') paintAlerts(); }
});

/* ---------- görünüm ---------- */
function renderLook(list) {
  const opt = (v, cls, n) => `<button class="opt" role="radio" aria-checked="${view === v}" data-set-view="${v}"><div class="prev ${cls}">${'<i></i>'.repeat(n)}</div><b>${esc(t(v === 'cards' ? 'viewCards' : 'viewList'))}</b><small>${esc(t(v === 'cards' ? 'layoutCardsD' : 'layoutListD'))}</small></button>`;
  const th = v => `<button role="radio" aria-checked="${theme === v}" data-set-theme="${v}">${esc(t('theme' + v[0].toUpperCase() + v.slice(1)))}</button>`;
  const langOpts = [`<option value="auto"${lang === 'auto' ? ' selected' : ''}>${esc(t('langAuto'))}</option>`].concat(Object.entries(LANGS).map(([k, n]) => `<option value="${k}"${lang === k ? ' selected' : ''}>${esc(n)}</option>`)).join('');
  list.innerHTML = `
    <div class="grp"><h3>${esc(t('layout'))}</h3><div class="opts" role="radiogroup">${opt('cards', 'c', 3)}${opt('list', 'l', 3)}</div></div>
    <div class="grp"><h3>${esc(t('theme'))}</h3><div class="seg2" role="radiogroup">${th('dark')}${th('light')}${th('system')}</div></div>
    <div class="grp sw"><h3><label for="langSel">${esc(t('language'))}</label></h3><select id="langSel">${langOpts}</select></div>
    <div class="grp"><div class="sw"><div><h3>${esc(t('spark'))}</h3><p>${esc(t('sparkD'))}</p></div><button class="tg" role="switch" aria-checked="${spark}" id="spkT" aria-label="${esc(t('spark'))}"></button></div></div>
    <div class="grp"><h3>${esc(t('badge'))}</h3><p>${esc(t('badgeD'))}</p>
      <h4 class="rhh">${esc(t('bStyle'))}</h4><div class="seg2" role="radiogroup">${['icon', 'badge'].map(v => `<button role="radio" aria-checked="${bstyle === v}" data-set-bstyle="${v}">${esc(t(v === 'icon' ? 'bsIcon' : 'bsBadge'))}</button>`).join('')}</div>
      <p class="hint">${esc(t(bstyle === 'icon' ? 'bsIconD' : 'bsBadgeD'))}</p>
      ${bstyle === 'icon' ? `<h4 class="rhh">${esc(t('bTheme'))}</h4><div class="seg2" role="radiogroup">${['auto', 'dark', 'light'].map(v => `<button role="radio" aria-checked="${bth === v}" data-set-bth="${v}">${esc(t(v === 'auto' ? 'btAuto' : v === 'dark' ? 'themeDark' : 'themeLight'))}</button>`).join('')}</div>` : ''}
      <div class="btns" style="margin-top:10px"><button class="a" data-go="p">${esc(t('goBoard'))}</button></div></div>
    <div class="grp"><div class="sw"><div><h3>${esc(t('trPack'))}</h3><p>${esc(t('trPackD'))}</p></div><button class="tg" role="switch" aria-checked="${trPack}" id="trT" aria-label="${esc(t('trPack'))}"></button></div><span class="err" id="trErr"></span></div>
    <div class="grp"><h3>${esc(t('bubbleT'))}</h3><p>${esc(t('bubbleD'))}</p><div class="tgts"><label>${esc(t('target1'))}<select id="tg1">${fiatOptions(ctgts[0])}</select></label><label>${esc(t('target2'))}<select id="tg2"><option value="">-</option>${fiatOptions(ctgts[1])}</select></label></div></div>
    <div class="grp"><h3>${esc(t('kbd'))}</h3><p>${esc(t('kbdD'))}</p></div>
    <div class="grp"><h3>${esc(t('incog'))}</h3><p>${esc(t('incogD'))}</p></div>
    <div class="grp" id="about"><h3>${esc(t('abAbout'))}</h3><div class="ver">${esc(t('version', {v: chrome.runtime.getManifest ? chrome.runtime.getManifest().version : ''}))}</div>
      <h4 class="rhh">${esc(t('abNew'))}</h4><ul class="rh">${RELEASES.map(([v, k]) => `<li><b>${esc(v)}</b><span>${esc(t(k))}</span></li>`).join('')}</ul>
      <div class="btns links">${[['site', 'lnSite'], ['gh', 'lnGh'], ['priv', 'lnPriv'], ['support', 'lnSupport']].map(([u, k]) => `<a class="a" href="${LINKS[u]}" target="_blank" rel="noopener">${esc(t(k))}</a>`).join('')}</div></div>`;
  const setTg = () => { ctgts = [$('#tg1').value, $('#tg2').value].filter(Boolean); save({ctgts}); };
  $('#tg1').onchange = setTg; $('#tg2').onchange = setTg;
  if (!fxList) loadFxList().then(() => { const a = $('#tg1'), b = $('#tg2'); if (a) a.innerHTML = fiatOptions(ctgts[0]); if (b) b.innerHTML = '<option value="">-</option>' + fiatOptions(ctgts[1]); });
  $('#langSel').onchange = e => {
    lang = e.target.value; setLang(lang); save({lang});
    applyLook(); applyI18n(); renderGrid(); stamp(); renderList();
    if (badges.length === 1) { badgeT = 0; pushBadge(badges[0], true); }
  };
}

/* ---------- kaynaklar ---------- */
let bgHealth = {};
async function readBgHealth() { try { const h = (await chrome.storage.local.get('health_bg')).health_bg; bgHealth = (h && h.h) || {}; } catch (e) {} }
function mergedHealth(k) {
  const a = HEALTH[k] || {}, b = bgHealth[k] || {};
  const ok = Math.max(a.ok || 0, b.ok || 0), fail = Math.max(a.fail || 0, b.fail || 0);
  const src = (a.ok || 0) + (a.fail || 0) >= (b.ok || 0) + (b.fail || 0) ? a : b;
  return {ok, fail, err: fail > ok ? (a.fail >= (b.fail || 0) ? a.err : b.err) : '', cool: Math.max(a.cool || 0, b.cool || 0), ms: src.ms};
}
let srcTimer = null;
function renderSrc(list) {
  const grp = (k, keys) => `<div class="sec">${esc(t(k))}</div>` + keys.map((s, i) => `<div class="row srow" data-s="${s}"><span class="ord">${i + 1}</span><div class="tx"><div class="tt">${esc(SRC[s])}</div><div class="sub">${esc(t(SRC_ROLE[s]))}</div></div><span class="sst"></span></div>`).join('');
  list.innerHTML = `<p class="note" style="padding-top:0">${esc(t('srcDesc'))}</p>
    <button class="a add" id="testAll">${esc(t('testAll'))}</button>
    ${grp('chainCrypto', ['kraken', 'cbx', 'binance'])}
    ${grp('chainFx', ['sq', 'yahoo', 'cb', 'capi', 'frank'])}
    ${trPack ? grp('chainKc', ['harem', 'canli', 'dovizcom']) : ''}
    <div class="grp"><div class="sw"><div><h3>${esc(t('hnotif'))}</h3><p>${esc(t('hnotifD'))}</p></div><button class="tg" role="switch" aria-checked="${hnotif}" id="hnT" aria-label="${esc(t('hnotif'))}"></button></div></div>`;
  $('#testAll').onclick = async () => {
    const b = $('#testAll'); b.disabled = true; b.textContent = t('testing');
    hreset();
    await Promise.all(Object.keys(PROBES).filter(k => trPack || !['harem', 'canli', 'dovizcom'].includes(k)).map(probe));
    b.disabled = false; b.textContent = t('testAll'); paintSrc();
  };
  readBgHealth().then(paintSrc);
  clearInterval(srcTimer);
  srcTimer = setInterval(() => { if (page === 'set' && tab === 'src') paintSrc(); else clearInterval(srcTimer); }, 2000);
}
function paintSrc() {
  document.querySelectorAll('.srow').forEach(r => {
    const h = mergedHealth(r.dataset.s), el = r.querySelector('.sst');
    let cls = 'idle', tx = t('stIdle');
    if (h.cool > Date.now()) { cls = 'cool'; tx = t('stCool'); }
    else if (h.fail > h.ok) { cls = 'err'; tx = t('stErr'); }
    else if (h.ok) { cls = 'ok'; tx = t('stOk'); }
    el.className = 'sst ' + cls;
    el.innerHTML = `<i></i>${esc(tx)}${h.ms != null && cls === 'ok' ? ` <small>${h.ms} ms</small>` : ''}`;
    el.title = [h.ok ? t('lastOk', {t: timeText(new Date(h.ok))}) : '', h.err].filter(Boolean).join(' · ');
  });
}

/* ---------- yedek: Google hesabı (Chrome eşitlemesi) ve JSON dosyası ---------- */
const bkDate = ts => new Date(ts).toLocaleString(locale(), {dateStyle: 'medium', timeStyle: 'short'});
let bkPend = null, bkNote = params.get('bk') || '';
const bkSum = d => t('bkSummary', {i: (d.items || []).length, a: (d.alerts || []).length, h: Object.keys(d.hold || {}).length});
async function doRestore(data) {
  const r = await applySettings(data);
  if (!r) return false;
  const u = new URL(location.href);
  u.searchParams.set('bk', r.trDropped ? 'tr' : 'done');
  location.replace(u.toString());
  return true;
}
function bkConfirmHtml(sum, from) {
  return `<div class="bkcf"><p>${esc(sum)}${from ? ' ' + esc(from) : ''}</p><p><b>${esc(t('bkConfirm'))}</b></p>
    <div class="btns"><button class="a add" data-bkyes>${esc(t('bkYes'))}</button><button class="a" data-bkno>${esc(t('bkCancel'))}</button></div></div>`;
}
async function renderBackup(list) {
  const l = await chrome.storage.local.get({bkAuto: true, bkLast: 0, bkErr: '', devId: ''});
  const meta = await cloudMeta();
  if (tab !== 'bk' || !list.isConnected) return;
  const metaTx = meta ? [bkDate(meta.t), t(meta.dev === l.devId ? 'bkThis' : 'bkOther'), meta.ver ? 'v' + meta.ver : '', fmt((meta.size || 0) / 1024, 1) + ' KB'].filter(Boolean).join(' · ') : t('bkNone');
  const err = !l.bkErr ? '' : l.bkErr === 'size' ? t('bkErrSize') : t('bkErr', {e: l.bkErr});
  const done = bkNote ? `<div class="okn">${esc(t('bkDone'))}${bkNote === 'tr' ? ' ' + esc(t('bkTrNote')) : ''}</div>` : '';
  list.innerHTML = `${done}
    <div class="grp"><h3>${esc(t('bkCloud'))}</h3><p>${esc(t('bkCloudD'))}</p><p>${esc(t('bkSyncNote'))}</p></div>
    <div class="grp"><div class="sw"><div><h3>${esc(t('bkAuto'))}</h3><p>${esc(t('bkAutoD'))}</p></div><button class="tg" role="switch" aria-checked="${l.bkAuto !== false}" id="bkAutoT" aria-label="${esc(t('bkAuto'))}"></button></div>
      <p>${esc(l.bkLast ? t('bkLast', {t: bkDate(l.bkLast)}) : t('bkNever'))}</p>
      <div class="btns"><button class="a add" id="bkNow">${esc(t('bkNow'))}</button></div><span class="err" id="bkErr">${esc(err)}</span></div>
    <div class="grp"><h3>${esc(t('bkInfo'))}</h3><p>${esc(metaTx)}</p>
      ${meta ? `<div class="btns"><button class="a" id="bkRes">${esc(t('bkRestore'))}</button></div>` : ''}<div id="bkCf"></div><span class="err" id="bkRErr"></span></div>
    <div class="grp"><h3>${esc(t('bkFile'))}</h3><p>${esc(t('bkFileD'))}</p>
      <div class="btns"><button class="a" id="bkExp">${esc(t('bkExport'))}</button><button class="a" id="bkImp">${esc(t('bkImport'))}</button></div>
      <input type="file" id="bkIn" accept=".json,application/json" hidden><div id="bkFcf"></div><span class="err" id="bkFErr"></span></div>`;
  bkNote = '';
  $('#bkAutoT').onclick = async e => { const on = e.currentTarget.getAttribute('aria-checked') !== 'true'; e.currentTarget.setAttribute('aria-checked', on); await chrome.storage.local.set({bkAuto: on, ...(on ? {bkDirty: true, bkDirtyT: 0} : {})}); };
  $('#bkNow').onclick = async () => {
    const b = $('#bkNow'); b.disabled = true; b.textContent = t('bkSaving');
    try { await cloudBackup(true); }
    catch (e) { await chrome.storage.local.set({bkErr: e && e.message === 'size' ? 'size' : String((e && e.message) || e).slice(0, 160)}); }
    if (tab === 'bk') renderList();
  };
  if (meta) $('#bkRes').onclick = async () => {
    const r = await cloudRead();
    if (!r || !cleanSettings(r.data)) { $('#bkRErr').textContent = t('bkReadErr'); return; }
    bkPend = r.data;
    $('#bkCf').innerHTML = bkConfirmHtml(bkSum(r.data), t('bkFrom', {d: bkDate(r.meta.t)}));
    $('#bkCf').scrollIntoView({block: 'nearest', behavior: 'smooth'});
  };
  $('#bkExp').onclick = async () => {
    const data = await collectSettings();
    const txt = JSON.stringify({app: 'ratedeck', ver: chrome.runtime.getManifest().version, t: Date.now(), data}, null, 1);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], {type: 'application/json'}));
    a.download = `ratedeck-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  $('#bkImp').onclick = () => $('#bkIn').click();
  $('#bkIn').onchange = async e => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    $('#bkFErr').textContent = ''; $('#bkFcf').innerHTML = '';
    if (!f) return;
    let j = null;
    try { if (f.size < 500000) j = JSON.parse(await f.text()); } catch (_) {}
    const d = j && ['ratedeck', 'kur-takip'].includes(j.app) && j.data ? j.data : j;
    if (!cleanSettings(d)) { $('#bkFErr').textContent = t('bkBad'); return; }
    bkPend = d;
    $('#bkFcf').innerHTML = bkConfirmHtml(bkSum(cleanSettings(d)), j && j.t > 0 ? t('bkFrom', {d: bkDate(j.t)}) : '');
    $('#bkFcf').scrollIntoView({block: 'nearest', behavior: 'smooth'});
  };
  list.onclick = async e => {
    if (e.target.closest('[data-bkno]')) { bkPend = null; $('#bkCf').innerHTML = ''; $('#bkFcf').innerHTML = ''; }
    else if (e.target.closest('[data-bkyes]') && bkPend) {
      const b = e.target.closest('[data-bkyes]'); b.disabled = true;
      if (!(await doRestore(bkPend))) { b.disabled = false; $('#bkRErr').textContent = t('bkBad'); }
    }
  };
}
async function checkOffer() {
  const el = $('#bkOffer'); if (!el) return;
  const l = await chrome.storage.local.get({fresh: false, devId: ''});
  const meta = l.fresh ? await cloudMeta() : null;
  if (!meta || meta.dev === l.devId) { el.hidden = true; return; }
  el.querySelector('p').textContent = t('bkOffer', {d: bkDate(meta.t)});
  $('#bkOfY').textContent = t('bkRestore'); $('#bkOfN').textContent = t('bkDismiss');
  el.hidden = false;
}
$('#bkOfY').onclick = async () => {
  const b = $('#bkOfY'); b.disabled = true;
  const r = await cloudRead();
  if (!r || !(await doRestore(r.data))) { $('#bkOffer p').textContent = t('bkReadErr'); b.disabled = false; }
};
$('#bkOfN').onclick = async () => { await chrome.storage.local.set({fresh: false}); $('#bkOffer').hidden = true; };
chrome.storage.onChanged.addListener((ch, area) => {
  if (area !== 'sync' || !ch.bk_meta) return;
  checkOffer();
  if (page === 'set' && tab === 'bk') renderList();
});

/* ---------- ayar olayları ---------- */
function togglePin(id) {
  badges = badges.includes(id) ? badges.filter(b => b !== id) : [...badges, id];
  save({badges});
  if (!badges.length) paintBadge(null);
  else if (badges.length === 1) { badgeT = 0; pushBadge(badges[0], true); }
  renderGrid();
  if (page === 'set') renderList();
}
function changed() {
  badges = badges.filter(b => items.includes(b));
  for (const k of Object.keys(hold)) if (!items.includes(k)) delete hold[k];
  save({items, badges, hold});
  if (!badges.length) paintBadge(null);
  renderGrid(); syncSubs(); loadHist(); pollFx(); cryptoFallback(); kcStart();
  if (page === 'set') renderList();
}
function move(from, to) {
  if (from === to || to < 0 || to >= items.length) return;
  const [x] = items.splice(from, 1);
  items.splice(to, 0, x);
  changed();
}
pb.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.add) { if (!items.includes(d.add)) { items.push(d.add); bad.delete(d.add.slice(2)); changed(); } }
  else if (d.q) { quote = d.q; mvMode = false; renderList(); }
  else if (d.retry != null) { pairsSt = 'idle'; loadPairs(); renderList(); }
  else if (d.pin) togglePin(items[+d.pin]);
  else if (d.rm) { items.splice(+d.rm, 1); changed(); }
  else if (d.reset != null) { items = DEF_ITEMS.slice(); badges = [DEF_BADGE]; changed(); pushBadge(DEF_BADGE, true); }
  else if (d.setView) setView(d.setView);
  else if (d.setTheme) { theme = d.setTheme; save({theme}); applyLook(); renderList(); }
  else if (d.setBstyle) { bstyle = d.setBstyle; save({bstyle}).then(() => { if (badges.length === 1) pushBadge(badges[0], true); }); renderList(); }
  else if (d.setBth) { bth = d.setBth; save({bth}).then(() => { if (badges.length === 1) pushBadge(badges[0], true); }); renderList(); }
  else if (d.go) showTab(d.go);
  else if (d.alt) { const a = alerts.find(x => x.id === d.alt); if (a) { a.on = !a.on; a.arm = true; save({alerts}); paintAlerts(); } }
  else if (d.ald) { alerts = alerts.filter(x => x.id !== d.ald); save({alerts}); paintAlerts(); }
  else if (d.sort) { sortBy = d.sort; save({sortBy}); renderGrid(); renderList(); }
  else if (d.mv) { mvMode = !mvMode; renderList(); }
  else if (d.mvretry != null) { mvSt = 'idle'; renderList(); }
  else if (b.id === 'hnT') { hnotif = !hnotif; save({hnotif}); b.setAttribute('aria-checked', hnotif); }
  else if (b.id === 'trT') {
    if (!trPack) {
      const req = chrome.permissions && chrome.permissions.request ? chrome.permissions.request({origins: TR_ORIGINS}) : Promise.resolve(true);
      req.then(ok => {
        if (!ok) { $('#trErr').textContent = t('trPackPerm'); return; }
        trPack = true; setTrOn(true); save({trPack}); renderList(); kcStart();
      }).catch(() => { $('#trErr').textContent = t('trPackPerm'); });
    } else {
      trPack = false; setTrOn(false); haremStop(); save({trPack});
      const had = items.some(id => isKC(split(id)[0]));
      items = items.filter(id => !isKC(split(id)[0])); changed();
      try { chrome.permissions.remove({origins: TR_ORIGINS}); } catch (e) {}
      renderList(); if (had) $('#trErr').textContent = t('trPackOff');
    }
  }
  else if (b.id === 'spkT') { spark = !spark; save({spark}); applyLook(); renderGrid(); loadHist(); renderList(); }
});
/* sürükle-bırak ve klavyeyle sıralama */
let dragI = null;
pb.addEventListener('dragstart', e => {
  const r = e.target.closest && e.target.closest('.row[data-i]'); if (!r) return;
  dragI = +r.dataset.i; r.classList.add('drag');
  e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(dragI));
});
pb.addEventListener('dragover', e => {
  const r = e.target.closest && e.target.closest('.row[data-i]'); if (dragI == null || !r) return;
  e.preventDefault();
  pb.querySelectorAll('.over').forEach(x => x.classList.remove('over'));
  if (+r.dataset.i !== dragI) r.classList.add('over');
});
pb.addEventListener('drop', e => {
  const r = e.target.closest && e.target.closest('.row[data-i]'); if (dragI == null || !r) return;
  e.preventDefault();
  const to = +r.dataset.i, from = dragI; dragI = null;
  move(from, from < to ? to - 1 : to);
});
pb.addEventListener('dragend', () => { dragI = null; pb.querySelectorAll('.drag,.over').forEach(x => x.classList.remove('drag', 'over')); });
pb.addEventListener('keydown', e => {
  const h = e.target.closest && e.target.closest('[data-h]'); if (!h) return;
  const i = +h.dataset.h, to = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : null;
  if (to == null || to < 0 || to >= items.length) return;
  e.preventDefault();
  [items[i], items[to]] = [items[to], items[i]];
  changed();
  const nh = pb.querySelector(`[data-h="${to}"]`); if (nh) nh.focus();
});

/* ---------- başlat ---------- */
applyLook();
applyI18n();
renderGrid();
stamp();
connect();
kcStart();
pollFx();
refRates().then(r => { ref = r; for (const id of items) if (id[0] === 'f') paintF(id); });
loadHist();
cbCurrencies();
(async () => {
  const el = $('#wnBar'); if (!el) return;
  const cur = chrome.runtime.getManifest().version;
  const {wnShow} = await chrome.storage.local.get({wnShow: ''});
  if (wnShow !== cur) return;
  el.querySelector('p').textContent = t('wnBanner', {v: cur});
  $('#wnMore').textContent = t('wnMore'); $('#wnX').setAttribute('aria-label', t('wnClose'));
  el.hidden = false;
  const done = () => { el.hidden = true; chrome.storage.local.set({wnShow: ''}); };
  $('#wnX').onclick = done;
  $('#wnMore').onclick = () => { done(); openSet('v'); setTimeout(() => { const a = $('#about'); if (a) a.scrollIntoView({block: 'start'}); }, 60); };
})();
checkOffer();
if (bkNote) { const u = new URL(location.href); u.searchParams.delete('bk'); history.replaceState(null, '', u.toString()); openSet('bk'); }
if (params.get('conv')) {
  const amt = parseFloat(params.get('amt')) || 1, from = (params.get('from') || '').toUpperCase();
  openConv({amt, from: from || conv.from, to: from && from !== conv.to ? conv.to : undefined});
}
})();
