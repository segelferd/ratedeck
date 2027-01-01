/* RateDeck – çok kaynaklı veri katmanı. Her veri türü için sıralı yedek zinciri, hata sayacı ve bekleme süresi.
   Bir kaynak ağ hatası verirse 15 sn'den başlayıp 5 dk'ya kadar artan sürede atlanır, sıradaki kaynağa geçilir.
   Dönüş kuralı: nesne = veri, null = bu kaynaklarda böyle bir çift yok, undefined = hiçbir kaynağa ulaşılamadı. */

const SRC = {kraken: 'Kraken', cbx: 'Coinbase Exchange', binance: 'Binance', sq: 'Swissquote', yahoo: 'Yahoo Finance', cb: 'Coinbase', capi: 'currency-api', frank: 'Frankfurter'};
const SRC_ROLE = {kraken: 'roleCrypto', cbx: 'roleCrypto', binance: 'roleCrypto', sq: 'roleFx', yahoo: 'roleFxHist', cb: 'roleFxMid', capi: 'roleDaily', frank: 'roleDaily'};
const KR_TICKER = 'https://api.kraken.com/0/public/Ticker';
const CBX_URL = 'https://api.exchange.coinbase.com/products/';
const BIN_URL = 'https://data-api.binance.vision/api/v3/';
const YH_URL = 'https://query1.finance.yahoo.com/v8/finance/chart/';
const FR_URL = 'https://api.frankfurter.dev/v1/';
const CAPI = d => [`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${d}/v1/currencies/usd.json`, `https://${d}.currency-api.pages.dev/v1/currencies/usd.json`];
const YMET = {XAU: 'GC=F', XAG: 'SI=F', XPT: 'PL=F', XPD: 'PA=F'};

/* ---------- sağlık takibi ---------- */
const HEALTH = {};
function hmark(k, ok, err, ms) {
  const h = HEALTH[k] || (HEALTH[k] = {n: 0});
  if (ok) { h.ok = Date.now(); h.n = 0; h.cool = 0; h.err = ''; if (ms != null) h.ms = ms; }
  else { h.fail = Date.now(); h.err = String(err || 'error'); h.n++; h.cool = Date.now() + Math.min(300000, 15000 * 2 ** (h.n - 1)); }
}
const havail = k => !(HEALTH[k] && HEALTH[k].cool > Date.now());
function hreset() { for (const k of Object.keys(HEALTH)) HEALTH[k].cool = 0; }

const isOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;
async function net(k, url, timeout = 8000) {
  /* bağlantı yokken kaynak suçlanmaz: bekleme süresi büyümez, kesinti bildirimi tetiklenmez */
  if (isOffline()) throw new Error('offline');
  if (!havail(k)) throw new Error('cooldown');
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), timeout), t0 = Date.now();
  try {
    const r = await fetch(url, {cache: 'no-store', signal: ctl.signal});
    if (r.status === 404 || r.status === 400) { hmark(k, true, null, Date.now() - t0); return null; }
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    hmark(k, true, null, Date.now() - t0);
    return j;
  } catch (e) {
    hmark(k, false, e.name === 'AbortError' ? 'timeout' : e.message);
    throw e;
  } finally { clearTimeout(tm); }
}
function memo(ms) {
  const m = new Map();
  return (key, fn) => {
    const c = m.get(key);
    if (c && Date.now() - c.t < ms) return c.p;
    const p = fn().catch(e => { m.delete(key); throw e; });
    m.set(key, {t: Date.now(), p});
    return p;
  };
}
/* Zincir yürütücü: sırayla dener, ağ hatasını not eder */
async function chain(steps) {
  let netErr = false;
  for (const [k, fn] of steps) {
    if (!havail(k)) { netErr = true; continue; }
    try { const v = await fn(); if (v) return v; } catch (e) { netErr = true; }
  }
  return netErr ? undefined : null;
}

/* ---------- döviz & metal sağlayıcıları ---------- */
const ONE = {bid: 1, ask: 1, ts: Infinity, src: '', mid: false};
const scale = (q, k) => ({...q, bid: q.bid * k, ask: q.ask * k, prev: q.prev ? q.prev * k : undefined});
const inv = q => ({...q, bid: 1 / q.ask, ask: 1 / q.bid, prev: q.prev ? 1 / q.prev : undefined});
const mkMid = (p, src, extra) => ({bid: p, ask: p, ts: Date.now(), src, mid: true, ...extra});
function combine(x, y) { /* 1 A = x USD, 1 B = y USD  ->  1 A = x / y B */
  const src = [...new Set([x.src, y.src].filter(Boolean))].join(' + ');
  const px = x === ONE ? 1 : x.prev, py = y === ONE ? 1 : y.prev;
  return {bid: x.bid / y.ask, ask: x.ask / y.bid, ts: Math.min(x.ts, y.ts), src,
    mid: (x === ONE || !!x.mid) && (y === ONE || !!y.mid), daily: !!(x.daily || y.daily), fut: !!(x.fut || y.fut),
    prev: px && py ? px / py : undefined};
}

/* alarm satış fiyatına bakar, aşırı fark onu boşuna çaldırır. Canlıda ölçülen en geniş fark %1,35 (paladyum) */
const MAX_SPREAD = 0.06;
const _sqNone = new Set(), sqMemo = memo(2500);
function sqRaw(pair) {
  if (_sqNone.has(pair)) return Promise.resolve(null);
  return sqMemo(pair, async () => {
    const j = await net('sq', SQ_URL + pair);
    const e = Array.isArray(j) && j[0];
    const list = (e && e.spreadProfilePrices) || [];
    const pos = list.filter(s => +s.bid > 0 && +s.ask > 0), good = pos.filter(s => +s.ask >= +s.bid && s.ask / s.bid - 1 <= MAX_SPREAD);
    if (!pos.length) { _sqNone.add(pair); return null; }
    const sp = good.find(s => s.spreadProfile === 'prime') || good[0];
    if (!sp) throw new Error('spread');   /* bozuk teklif: bu tur sıradaki kaynağa geçilir */
    return {bid: +sp.bid, ask: +sp.ask, ts: +e.ts || Date.now(), src: SRC.sq, mid: false};
  });
}
async function sqPair(A, B) {
  const d = await sqRaw(`${A}/${B}`);
  if (d) return d;
  const i = await sqRaw(`${B}/${A}`);
  return i ? inv(i) : null;
}

const _yhNone = new Set(), yhMemo = memo(4000);
function yhRaw(sym) {
  if (_yhNone.has(sym)) return Promise.resolve(null);
  return yhMemo(sym, async () => {
    const j = await net('yahoo', `${YH_URL}${encodeURIComponent(sym)}?range=1d&interval=1d`);
    const m = j && j.chart && j.chart.result && j.chart.result[0] && j.chart.result[0].meta;
    if (!m || !(+m.regularMarketPrice > 0)) { _yhNone.add(sym); return null; }
    const p = +m.regularMarketPrice;
    return {bid: p, ask: p, ts: (+m.regularMarketTime || 0) * 1000 || Date.now(), src: SRC.yahoo, mid: true, fut: sym.endsWith('=F'), prev: +m.previousClose || +m.chartPreviousClose || undefined};
  });
}
function yhPair(A, B) {
  if (METALS[A] || METALS[B]) return B === 'USD' && YMET[A] ? yhRaw(YMET[A]) : Promise.resolve(null);
  if (B === 'USD') return yhUsd(A);
  /* 0,05'ten küçük çapraz 4 basamakta kaba kalır: dolar üzerinden hesap daha doğru */
  return yhRaw(`${A}${B}=X`).then(q => (q && A !== 'USD' && q.bid < 0.05 ? null : q));
}
/* Yahoo 4 basamak verir: KRWUSD 0,0008 gibi küçük kurlar çok kabadır, dolar karşılığı ters çevrilir */
const yhUsd = async C => {
  if (YMET[C]) return yhRaw(YMET[C]);
  if (!['EUR', 'GBP', 'AUD', 'NZD'].includes(C)) { const q = await yhRaw(`USD${C}=X`); if (q) return inv(q); }
  return yhRaw(`${C}USD=X`);
};

const cbMemo = memo(60000), cbHot = memo(5000);   /* cbHot: kaynaklar çelişince bir dakikalık bellek beklenmez */
const cbRates = hot => (hot ? cbHot : cbMemo)('r', async () => { const j = await net('cb', CB_RATES); return j && j.data && j.data.rates; });
async function cbUsd(C, hot) { if (METALS[C]) return null; const r = await cbRates(hot); return r && +r[C] > 0 ? mkMid(1 / +r[C], SRC.cb) : null; }

const krMemo = memo(8000);
async function krPaxg() {
  const j = await krMemo('paxg', () => net('kraken', `${KR_TICKER}?pair=PAXG/USD`));
  const x = j && j.result && Object.values(j.result)[0];
  return x ? {bid: +x.b[0], ask: +x.a[0], ts: Date.now(), src: 'Kraken PAXG', mid: false} : null;
}

const capiMemo = memo(1800000);
const capiLatest = () => capiMemo('latest', async () => {
  for (const u of CAPI('latest')) { const j = await net('capi', u).catch(() => null); if (j && j.usd) return j; }
  throw new Error('capi');
});
async function capiUsd(C) {
  const j = await capiLatest(); const r = +j.usd[C.toLowerCase()];
  return r > 0 ? {...mkMid(1 / r, SRC.capi), ts: Date.parse(j.date) || Date.now(), daily: true} : null;
}
const frMemo = memo(1800000);
const frLatest = () => frMemo('latest', () => net('frank', `${FR_URL}latest?base=USD`));
async function frUsd(C) {
  if (METALS[C]) return null;
  const j = await frLatest(); const r = j && j.rates && +j.rates[C];
  return r > 0 ? {...mkMid(1 / r, SRC.frank), ts: Date.parse(j.date) || Date.now(), daily: true} : null;
}

async function usdLeg(C) {
  if (C === 'USD') return ONE;
  return chain([['sq', () => sqPair(C, 'USD')], ['yahoo', () => yhUsd(C)], ['cb', () => cbUsd(C)], ['kraken', () => (C === 'XAU' ? krPaxg() : null)], ['capi', () => capiUsd(C)], ['frank', () => frUsd(C)]]);
}
/* ---------- fiyat denetimi ----------
   30 Aralık 2026: Swissquote XAU/TRY'yi 7,5 kat düşük veriyordu; tek bir dolar kuru donunca da ona bağlı bütün çiftler bozuluyordu.
   Bu yüzden önce her dolar kuru (vet) ikinci kaynakla, sonra doğrudan çapraz fiyat (fxQuote) dolar üzerinden hesapla denetlenir.
   Sınırlar: canlı kaynaklar %2 (ölçüm, 76 çift: sağlamlarda en çok %0,33, bozuklarda en az %6), vadeli metal %3 (spot farkı en çok %1,2);
   canlı kaynaklar çelişince günlük kur hakemdir: gün içi hareket sapma sayılmasın diye döviz %5, metal %10. */
const LAG = 15 * 60000, midOf = q => (q.bid + q.ask) / 2;
const near = (a, b, metal) => Math.abs(midOf(a) / midOf(b) - 1) <= (a.daily || b.daily ? (metal ? 0.1 : 0.05) : a.fut || b.fut ? 0.03 : 0.02);
/* denetim kaynağı beklenirken fiyat uzun süre boş kalmasın: 2,5 sn'de gelmeyen atlanır */
const soft = p => Promise.race([Promise.resolve(p).catch(() => null), new Promise(r => setTimeout(r, 2500, null))]);
const dailyUsd = C => capiUsd(C).catch(() => null).then(q => q || frUsd(C));
const legOk = new Map(), dirOk = new Map();
/* az önce denetlenen ve pek oynamayan fiyat için yeniden istek atılmaz */
const isOld = q => Date.now() - q.ts > LAG;
const fresh = (map, k, q) => { const v = map.get(k); return !!v && v.src === q.src && Date.now() - v.t < 60000 && Math.abs(midOf(q) / v.m - 1) < 0.005 && q.ts >= v.ts - 60000 && isOld(q) === v.old; };
const pass = (map, k, q) => { map.set(k, {t: Date.now(), m: midOf(q), src: q.src, ts: q.ts, old: isOld(q)}); return q; };
/* Elde yalnız günlük kur varken sınır fiyatın yaşına bağlıdır:
   taze fiyat: 1,6 kat. Gerçek sert hareket gizlenmez, 7,5 katlık hata yine yakalanır;
   eski fiyat: günlük kura yakın olmalı (metal %3, Swissquote döviz %2, Yahoo döviz %5), yoksa donmuş sayılır. */
function dailyOk(q, d, metal) {
  const r = midOf(q) / midOf(d);
  return isOld(q) ? Math.abs(r - 1) <= (metal ? 0.03 : q.src === SRC.sq ? 0.02 : 0.05) : r <= 1.6 && r >= 1 / 1.6;
}
/* öteki kaynaklara ulaşılıyor ama bu birimi hiçbiri tanımıyor (ör. CLF) */
async function soleSource(C) {
  const r = await soft(cbRates()), j = await soft(capiLatest());
  return !!r && !!j && !(+r[C] > 0) && !(+j.usd[C.toLowerCase()] > 0);
}
const WEEKEND = 4 * 864e5;
/* q: 1 C = ? USD. Döner: güvenilen fiyat; undefined = kaynaklar çelişiyor ya da eski fiyat denetlenemiyor.
   O zaman yeni fiyat gösterilmez: panelde son bilinen değer saatiyle kalır, alarm bu turu atlar. */
async function vet(C, q) {
  if (!q || q.daily || fresh(legOk, C, q)) return q;
  const metal = !!METALS[C], ok = s => (s === q ? pass(legOk, C, q) : s);
  let seen = [q];
  if (isOld(q) && q.src !== SRC.yahoo) {   /* fiyat eski: piyasa mı kapalı (Yahoo da eski), kaynak mı donmuş (Yahoo taze)? */
    const y = await soft(yhUsd(C));
    if (y && !isOld(y)) {
      if (near(y, q, metal)) return y.fut ? ok(q) : y;
      seen = [y];   /* q donmuş: bundan sonra hiçbir karşılaştırmayı kazanamaz */
    }
  }
  const live = [['yahoo', () => yhUsd(C)]];
  if (metal) { if (C === 'XAU') live.push(['kraken', krPaxg]); } else live.unshift(['cb', () => cbUsd(C)]);
  for (const [, fn] of live) {
    let r = await soft(fn());
    if (!r || r.src === q.src || seen.some(s => s.src === r.src)) continue;
    let hit = seen.find(s => near(s, r, metal));
    if (!hit && r.src === SRC.cb) { r = (await soft(cbUsd(C, true))) || r; hit = seen.find(s => near(s, r, metal)); }
    if (hit) return ok(hit);
    seen.push(r);
  }
  const d = await soft(dailyUsd(C)), s0 = seen[0];
  if (seen.length === 1) {   /* çelişen canlı kaynak yok */
    if (d) return dailyOk(s0, d, metal) ? ok(s0) : undefined;
    return !isOld(s0) || (Date.now() - s0.ts < WEEKEND && await soleSource(C)) ? s0 : undefined;
  }
  /* canlı kaynaklar çelişiyor: günlük kura uyan seçilir. Donmuş fiyat dünkü kura zaten benzer, eski Swissquote kazanamaz */
  let hits = d ? seen.filter(s => near(s, d, metal) && !(s.src === SRC.sq && isOld(s))) : [];
  if (hits.length > 1) {   /* birden fazlası uyuyor (ARS, GHS, LSL): %2'den yakın ve bir hafta sonundan eski olmayan ilk kaynak */
    hits = hits.filter(s => near({...s, fut: false}, {...d, daily: false}) && Date.now() - s.ts < WEEKEND).slice(0, 1);
  }
  return hits.length ? ok(hits[0]) : undefined;
}
async function fxQuote(A, B) {
  const m = METALS[A];
  if (m && m.g) { const q = await fxQuote(m.g, B); return q && scale(q, 1 / OZ); }
  if (A === B) return {...ONE, ts: Date.now()};
  const d = await chain([['sq', () => sqPair(A, B)], ['yahoo', () => yhPair(A, B)]]);
  if (A === 'USD' || B === 'USD') {
    const C = B === 'USD' ? A : B, q = d ? (B === 'USD' ? d : inv(d)) : await usdLeg(C), v = await vet(C, q);
    return !v ? v : v === q && d ? d : B === 'USD' ? v : inv(v);
  }
  const k = `${A}/${B}`;
  if (d && fresh(dirOk, k, d)) return d;
  const leg = async C => vet(C, await usdLeg(C));
  const [x, y] = await Promise.all([leg(A), leg(B)]);
  if (x && y) {
    const c = combine(x, y);
    /* yaş dolar kurlarına göre ölçülür: hafta sonu hepsi birlikte eskir, doğru fiyat elenmez */
    const metal = !!(METALS[A] || METALS[B]);
    return d && (c.daily ? dailyOk(d, c, metal) : near(d, c, metal) && d.ts >= c.ts - LAG) ? pass(dirOk, k, d) : c;
  }
  return d || d === undefined || x === undefined || y === undefined ? undefined : null;
}

/* ---------- kripto sağlayıcıları ---------- */
function krakenSnap(sym) {
  if (!havail('kraken')) return Promise.reject(new Error('cooldown'));
  return new Promise((res, rej) => {
    let w; const t0 = Date.now();
    const fail = e => { clearTimeout(t); try { w.close(); } catch (_) {} hmark('kraken', false, e); rej(new Error(e)); };
    const t = setTimeout(() => fail('timeout'), 8000);
    try { w = new WebSocket(WS_URL); } catch (e) { clearTimeout(t); return rej(e); }
    w.onopen = () => w.send(JSON.stringify({method: 'subscribe', params: {channel: 'ticker', symbol: [sym], snapshot: true}}));
    w.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch (_) { return; }
      if (m.channel === 'ticker' && Array.isArray(m.data) && m.data[0]) {
        clearTimeout(t); try { w.close(); } catch (_) {}
        hmark('kraken', true, null, Date.now() - t0);
        const x = m.data[0];
        res({last: +x.last, pct: +x.change_pct, high: +x.high, low: +x.low, src: SRC.kraken});
      } else if (m.method === 'subscribe' && m.success === false) {
        clearTimeout(t); try { w.close(); } catch (_) {} res(null);
      }
    };
    w.onerror = () => fail('ws');
  });
}
async function krRest(sym) {
  const j = await net('kraken', `${KR_TICKER}?pair=${encodeURIComponent(sym)}`);
  if (!j || (j.error && j.error.length)) return null;
  const x = Object.values(j.result || {})[0];
  return x ? {last: +x.c[0], pct: null, high: +x.h[1], low: +x.l[1], src: SRC.kraken} : null;
}
async function cbxStats(b, q) {
  const j = await net('cbx', `${CBX_URL}${b}-${q}/stats`);
  if (!j || !(+j.last > 0)) return null;
  return {last: +j.last, pct: +j.open > 0 ? (+j.last / +j.open - 1) * 100 : null, high: +j.high, low: +j.low, src: SRC.cbx};
}
const binSym = (b, q) => b + (q === 'USD' ? 'USDT' : q);
async function binTicker(b, q) {
  const j = await net('binance', `${BIN_URL}ticker/24hr?symbol=${binSym(b, q)}`);
  if (!j || !(+j.lastPrice > 0)) return null;
  return {last: +j.lastPrice, pct: +j.priceChangePercent, high: +j.highPrice, low: +j.lowPrice, src: SRC.binance + (q === 'USD' ? ' · USDT' : '')};
}
/* mode: 'snap' (WS anlık görüntü, 24 saat yüzdesiyle) | 'rest' (Kraken REST) | 'alt' (Kraken'i atla) */
function cryptoQuote(b, q, mode = 'snap') {
  const sym = `${b}/${q}`;
  const steps = [];
  if (mode === 'snap') steps.push(['kraken', () => krakenSnap(sym)]);
  if (mode === 'rest') steps.push(['kraken', () => krRest(sym)]);
  steps.push(['cbx', () => cbxStats(b, q)], ['binance', () => binTicker(b, q)]);
  return chain(steps);
}

/* ---------- geçmiş (grafikler) ---------- */
const SPAN = {'1d': 864e5, '1w': 7 * 864e5, '1m': 30 * 864e5};
async function krHist(sym, r) {
  const iv = {'1d': 60, '1w': 240, '1m': 1440}[r];
  const j = await net('kraken', `${KR_OHLC}?interval=${iv}&since=${Math.floor((Date.now() - SPAN[r]) / 1000) - iv * 60}&pair=${encodeURIComponent(sym)}`);
  if (!j || (j.error && j.error.length)) return null;
  const k = Object.keys(j.result || {}).find(x => x !== 'last');
  const pts = k ? j.result[k].map(c => [c[0] * 1000, +c[4]]).filter(p => p[1] > 0) : [];
  return pts.length > 1 ? {pts, src: SRC.kraken} : null;
}
async function cbxHist(b, q, r) {
  const g = {'1d': 3600, '1w': 21600, '1m': 86400}[r];
  const j = await net('cbx', `${CBX_URL}${b}-${q}/candles?granularity=${g}`);
  if (!Array.isArray(j)) return null;
  const from = Date.now() - SPAN[r];
  const pts = j.map(c => [c[0] * 1000, +c[4]]).filter(p => p[0] >= from - g * 1000 && p[1] > 0).reverse();
  return pts.length > 1 ? {pts, src: SRC.cbx} : null;
}
async function binHist(b, q, r) {
  const [iv, n] = {'1d': ['1h', 25], '1w': ['4h', 43], '1m': ['1d', 31]}[r];
  const j = await net('binance', `${BIN_URL}klines?symbol=${binSym(b, q)}&interval=${iv}&limit=${n}`);
  if (!Array.isArray(j)) return null;
  const pts = j.map(c => [c[0], +c[4]]).filter(p => p[1] > 0);
  return pts.length > 1 ? {pts, src: SRC.binance} : null;
}
function cryptoHist(b, q, r) {
  const sym = `${b}/${q}`;
  return chain([['kraken', () => krHist(sym, r)], ['cbx', () => cbxHist(b, q, r)], ['binance', () => binHist(b, q, r)]]);
}

/* Yahoo seri: [[ts, close]] */
async function yhSeries(sym, r) {
  if (_yhNone.has(sym)) return null;
  const [range, iv] = {'1d': ['1d', '15m'], '1w': ['5d', '1h'], '1m': ['1mo', '1d'], '7d': ['1mo', '1d']}[r];
  const j = await net('yahoo', `${YH_URL}${encodeURIComponent(sym)}?range=${range}&interval=${iv}`);
  const res = j && j.chart && j.chart.result && j.chart.result[0];
  if (!res || !res.timestamp) return null;
  const c = (res.indicators.quote[0] || {}).close || [];
  let pts = res.timestamp.map((ts, i) => [ts * 1000, +c[i]]).filter(p => p[1] > 0);
  if (r === '7d') pts = pts.slice(-8);
  return pts.length > 1 ? pts : null;
}
function alignDiv(a, b) { /* a / b, b en yakın zaman damgasıyla eşlenir */
  let j = 0;
  return a.map(([ts, v]) => { while (j < b.length - 1 && Math.abs(b[j + 1][0] - ts) <= Math.abs(b[j][0] - ts)) j++; return [ts, v / b[j][1]]; });
}
async function yhHist(A, B, r) {
  const usdSeries = async C => (C === 'USD' ? 'one' : yhSeries(YMET[C] || `${C}USD=X`, r));
  if (!METALS[A] && !METALS[B]) { const p = await yhSeries(`${A}${B}=X`, r); if (p) return {pts: p, src: SRC.yahoo}; }
  const [x, y] = await Promise.all([usdSeries(A), usdSeries(B)]);
  if (!x || !y) return null;
  return {pts: y === 'one' ? x : x === 'one' ? y.map(([t, v]) => [t, 1 / v]) : alignDiv(x, y), src: SRC.yahoo, fut: !!YMET[A]};
}
/* currency-api günlük: tarih başına kalıcı önbellek */
async function fxDay(date) {
  const key = 'fxd:' + date;
  try { const c = (await chrome.storage.local.get(key))[key]; if (c) return Object.keys(c).length ? c : null; } catch (e) {}
  let miss = 0;
  for (const u of CAPI(date)) {
    try {
      const j = await net('capi', u);
      if (j && j.usd) { try { await chrome.storage.local.set({[key]: j.usd}); } catch (e) {} return j.usd; }
      if (j === null) miss++;
    } catch (e) {}
  }
  /* yayımlanmamış gün (iki adres de 404): 2 günden eskiyse boş kaydet, her grafikte yeniden istenmesin */
  if (miss === 2 && Date.now() - Date.parse(date) > 2 * 864e5) { try { await chrome.storage.local.set({[key]: {}}); } catch (e) {} }
  return null;
}
const lastDates = n => Array.from({length: n}, (_, i) => new Date(Date.now() - (n - i) * 864e5).toISOString().slice(0, 10));
async function capiHist(A, B, r) {
  if (r === '1d') return null;
  const dates = lastDates(r === '1m' ? 30 : 7);
  const days = await Promise.all(dates.map(fxDay));
  const pts = days.map((d, i) => [Date.parse(dates[i]), d ? refPrice({rates: d}, A, B) : null]).filter(p => p[1] > 0);
  return pts.length > 1 ? {pts, src: SRC.capi, daily: true} : null;
}
async function frHist(A, B, r) {
  if (r === '1d' || METALS[A] || METALS[B]) return null;
  const start = new Date(Date.now() - SPAN[r === '7d' ? '1w' : r]).toISOString().slice(0, 10);
  const j = await net('frank', `${FR_URL}${start}..?base=${A}&symbols=${B}`);
  const pts = j && j.rates ? Object.entries(j.rates).map(([d, o]) => [Date.parse(d), +o[B]]).filter(p => p[1] > 0) : [];
  return pts.length > 1 ? {pts, src: SRC.frank, daily: true} : null;
}
/* Gün içi yedek (Yahoo serisi boşsa): 1 birim = x USD, 15 dk mumları. Yalnız düzenli işlem gören çiftler burada;
   yen (seyrek işlem), TL, gümüş, platin ve paladyum için uygun kaynak yok, onlar haftalık gösterilir.
   PAXG altın karşılığı bir token'dır, spot altın değildir (tok: grafikte not çıkar). */
const DAY_ALT = {EUR: ['EUR/USD'], GBP: ['GBP/USD'], AUD: ['AUD/USD'], CAD: ['USD/CAD', true], CHF: ['USD/CHF', true]};
const dayMemo = memo(60000);
async function krDay(pair) {
  const from = Date.now() - SPAN['1d'];
  const j = await net('kraken', `${KR_OHLC}?interval=15&since=${Math.floor(from / 1000)}&pair=${encodeURIComponent(pair)}`);
  if (!j || (j.error && j.error.length)) return null;
  const k = Object.keys(j.result || {}).find(x => x !== 'last'), c = k ? j.result[k] : [];
  if (c.length < 8 || c.filter(x => +x[7] > 0).length < c.length / 2) return null;   /* işlem seyrekse çizgi yanıltır */
  return c.map(x => [x[0] * 1000, +x[4]]).filter(p => p[1] > 0);
}
async function cbxDay(prod) {
  const j = await net('cbx', `${CBX_URL}${prod}/candles?granularity=900`), from = Date.now() - SPAN['1d'];
  const p = Array.isArray(j) ? j.map(c => [c[0] * 1000, +c[4]]).filter(x => x[0] >= from && x[1] > 0).reverse() : [];
  return p.length < 48 ? null : p;
}
const dayAlt = C => dayMemo(C, async () => {
  if (C === 'XAU') return (await chain([
    ['kraken', async () => { const pts = await krDay('PAXG/USD'); return pts && {pts, src: 'Kraken PAXG', tok: true}; }],
    ['cbx', async () => { const pts = await cbxDay('PAXG-USD'); return pts && {pts, src: 'Coinbase PAXG', tok: true}; }]])) || null;
  const [pair, rev] = DAY_ALT[C];
  const pts = await krDay(pair);
  return pts && {pts: rev ? pts.map(([t, v]) => [t, 1 / v]) : pts, src: SRC.kraken};
}).catch(() => null);
/* 1 günlük seri: önce Yahoo; Yahoo'da boş kalan taraf yedekten tamamlanır, dolu taraf için yedeğe gidilmez */
async function dayHist(A, B) {
  const yh = s => yhSeries(s, '1d').catch(() => null);
  if (!METALS[A] && !METALS[B]) { const p = await yh(`${A}${B}=X`); if (p) return {pts: p, src: SRC.yahoo}; }
  const codes = [A, B], legs = await Promise.all(codes.map(async C => {
    if (C === 'USD') return {one: true};
    const pts = await yh(YMET[C] || `${C}USD=X`); return pts && {pts, src: SRC.yahoo};
  }));
  if (codes.some((C, i) => !legs[i] && C !== 'XAU' && !DAY_ALT[C])) return null;
  const [x, y] = await Promise.all(codes.map((C, i) => legs[i] || dayAlt(C)));
  if (!x || !y || (x.one && y.one)) return null;
  let a = x.pts, b = y.pts;
  if (a && b) {   /* ortak saat aralığı; hafta sonu gibi hiç örtüşmüyorsa en yakın kur kullanılır */
    const from = Math.max(a[0][0], b[0][0]), to = Math.min(a[a.length - 1][0], b[b.length - 1][0]);
    const cut = a.filter(p => p[0] >= from);
    if (from < to && cut.length > 1) a = cut;
  }
  const tok = !!(x.tok || y.tok);
  return {pts: y.one ? a : x.one ? b.map(([t, v]) => [t, 1 / v]) : alignDiv(a, b),
    src: [...new Set([x.src, y.src].filter(Boolean))].join(' + '), tok,
    fut: !!YMET[A] || tok || [x, y].some(l => l.src === SRC.kraken)};   /* fut: seviye farkı var, son nokta canlı fiyata hizalanır */
}
async function fxHist(A, B, r) {
  const m = METALS[A];
  if (m && m.g) { const h = await fxHist(m.g, B, r); return h && {...h, pts: h.pts.map(([t, v]) => [t, v / OZ])}; }
  if (r === '1d') return dayHist(A, B);   /* currency-api ve Frankfurter günlük kurdur, gün içi vermez */
  const steps = r === '7d'
    ? [['capi', () => capiHist(A, B, '1w')], ['yahoo', () => yhHist(A, B, '7d')], ['frank', () => frHist(A, B, '1w')]]
    : [['yahoo', () => yhHist(A, B, r)], ['capi', () => capiHist(A, B, r)], ['frank', () => frHist(A, B, r)]];
  return chain(steps);
}

/* ---------- önceki gün referansı ---------- */
let _ref = null, _refT = 0;
async function refRates() {
  if (_ref && Date.now() - _refT < 3600000) return _ref;
  const r = await chain([
    ['capi', async () => { const j = await capiLatest(); return {rates: j.usd, date: j.date, src: SRC.capi}; }],
    ['frank', async () => { const j = await frLatest(); if (!j || !j.rates) return null; const rates = {}; for (const [k, v] of Object.entries(j.rates)) rates[k.toLowerCase()] = v; return {rates, date: j.date, src: SRC.frank}; }]
  ]);
  if (r) { _ref = r; _refT = Date.now(); }
  return _ref;
}
function refPrice(ref, A, B) {
  if (!ref) return null;
  const m = METALS[A];
  if (m && m.g) { const p = refPrice(ref, m.g, B); return p && p / OZ; }
  const ra = A === 'USD' ? 1 : +ref.rates[A.toLowerCase()], rb = B === 'USD' ? 1 : +ref.rates[B.toLowerCase()];
  return ra > 0 && rb > 0 ? rb / ra : null;
}
/* Önceki gün değişimi: önce currency-api/Frankfurter, yoksa Yahoo önceki kapanışı */
function fxChange(ref, A, B, q) {
  const mid = (q.bid + q.ask) / 2;
  const rp = refPrice(ref, A, B) || q.prev;
  return rp ? (mid / rp - 1) * 100 : null;
}

/* ---------- birim çevirme ---------- */
let _fiat = null;
function fiatSet() {
  if (_fiat) return _fiat;
  try { _fiat = new Set(Intl.supportedValuesOf('currency')); } catch (e) { _fiat = new Set(Object.keys(SYM).filter(k => !['BTC', 'ETH', 'USDT'].includes(k))); }
  return _fiat;
}
const isFx = c => !!METALS[c] || (fiatSet().has(c) && !['XBT', 'XDG'].includes(c));
const usdMemo = memo(30000);
function usdOf(code) {
  if (code === 'USD') return Promise.resolve(1);
  return usdMemo(code, async () => {
    if (isFx(code)) { const q = await fxQuote(code, 'USD'); return q ? (q.bid + q.ask) / 2 : null; }
    const c = await cryptoQuote(code, 'USD', 'rest');
    return c ? c.last : null;
  }).catch(() => null);
}

/* ---------- rozet ve alarm için tek kalem bilgisi ---------- */
async function fetchInfo(id) {
  const [a, b] = id.slice(2).split('/');
  if (id[0] === 'c') {
    let s = await cryptoQuote(a, b, 'snap');
    if (s && s.pct == null) s = {...s, pct: 0};
    if (!s) throw new Error('no data');
    return {id, v: s.last, pct: s.pct, pctKey: 'h24', src: s.src};
  }
  const [q, ref] = await Promise.all([fxQuote(a, b), refRates()]);
  if (!q) throw new Error('no data');
  return {id, v: q.mid ? q.bid : q.ask, pct: fxChange(ref, a, b, q), pctKey: 'vsY', src: q.src};
}

/* ---------- kaynak testi (Kaynaklar sekmesi) ---------- */
const PROBES = {
  kraken: () => fetch(`${KR_TICKER}?pair=BTC/USD`, {cache: 'no-store'}),
  cbx: () => fetch(`${CBX_URL}BTC-USD/stats`, {cache: 'no-store'}),
  binance: () => fetch(`${BIN_URL}ticker/price?symbol=BTCUSDT`, {cache: 'no-store'}),
  sq: () => fetch(SQ_URL + 'EUR/USD', {cache: 'no-store'}),
  yahoo: () => fetch(`${YH_URL}EURUSD=X?range=1d&interval=1d`, {cache: 'no-store'}),
  cb: () => fetch(CB_RATES, {cache: 'no-store'}),
  capi: () => fetch(CAPI('latest')[0], {cache: 'no-store'}),
  frank: () => fetch(`${FR_URL}latest?base=USD&symbols=EUR`, {cache: 'no-store'})
};
async function probe(k) {
  if (isOffline()) return false;
  const t0 = Date.now();
  try {
    const r = await Promise.race([PROBES[k](), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 8000))]);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    hmark(k, true, null, Date.now() - t0);
    return true;
  } catch (e) { hmark(k, false, e.message); return false; }
}

/* ================= v1.3 ================= */
SRC.harem = 'Harem Altın'; SRC.canli = 'canlidoviz'; SRC.dovizcom = 'doviz.com';
SRC_ROLE.harem = 'roleKc'; SRC_ROLE.canli = 'roleKc'; SRC_ROLE.dovizcom = 'roleKc';
let TR_ON = false;   /* Türkiye paketi açık değilse Kapalıçarşı adreslerine hiç istek atılmaz */
const setTrOn = v => { TR_ON = !!v; };

/* ---------- Kapalıçarşı: Harem Altın canlı yayını -> canlidoviz -> doviz.com -> hesaplanan ---------- */
const HAREM_WS = 'wss://hrmsocketonly.haremaltin.com/socket.io/?EIO=4&transport=websocket';
const HAREM = {data: {}, t: 0};
const haremTs = s => { const m = String(s || '').match(/(\d\d)-(\d\d)-(\d{4}) (\d\d:\d\d:\d\d)/); return m ? Date.parse(`${m[3]}-${m[2]}-${m[1]}T${m[4]}+03:00`) : Date.now(); };
function haremMerge(d) { for (const [k, v] of Object.entries(d || {})) HAREM.data[k] = {...(HAREM.data[k] || {}), ...v}; HAREM.t = Date.now(); }
/* Popup açıkken sürekli bağlantı; arka planda tek seferlik anlık görüntü */
let haremWs = null, haremOk = false, haremBack = 2000;
function haremLive(onTick) {
  if (!TR_ON || haremWs) return;
  try { haremWs = new WebSocket(HAREM_WS); } catch (e) { haremWs = null; return; }
  haremWs.onmessage = ev => {
    const d = String(ev.data);
    if (d[0] === '0') haremWs.send('40');
    else if (d === '2') haremWs.send('3');
    else if (d.startsWith('42')) {
      try { const [name, p] = JSON.parse(d.slice(2)); if (name === 'price_changed' && p && p.data) { haremMerge(p.data); haremOk = true; hmark('harem', true); onTick && onTick(Object.keys(p.data)); } } catch (e) {}
    }
  };
  haremWs.onclose = () => { haremWs = null; if (haremOk) hmark('harem', false, 'ws closed'); haremOk = false; setTimeout(() => haremLive(onTick), haremBack); haremBack = Math.min(haremBack * 2, 60000); };
  haremWs.onerror = () => { try { haremWs.close(); } catch (_) {} };
}
const haremMemo = memo(20000);
const haremSnap = () => (Date.now() - HAREM.t < 20000 && haremOk ? Promise.resolve(HAREM.data) : haremMemo('s', () => new Promise((res, rej) => {
  if (!havail('harem')) return rej(new Error('cooldown'));
  let w; const t0 = Date.now();
  const fail = e => { clearTimeout(tm); try { w.close(); } catch (_) {} hmark('harem', false, e); rej(new Error(e)); };
  const tm = setTimeout(() => fail('timeout'), 8000);
  try { w = new WebSocket(HAREM_WS); } catch (e) { clearTimeout(tm); return rej(e); }
  w.onmessage = ev => {
    const d = String(ev.data);
    if (d[0] === '0') w.send('40');
    else if (d.startsWith('42')) {
      try { const [name, p] = JSON.parse(d.slice(2)); if (name === 'price_changed' && p && p.data) { haremMerge(p.data); clearTimeout(tm); try { w.close(); } catch (_) {} hmark('harem', true, null, Date.now() - t0); res(HAREM.data); } } catch (e) {}
    }
  };
  w.onerror = () => fail('ws');
})));
function haremPick(data, key) {
  const x = data && data[key];
  if (!x || !(+x.satis > 0)) return null;
  const a = +x.satis, b = +x.alis > 0 ? +x.alis : a, k = +x.kapanis;
  return {bid: b, ask: a, ts: haremTs(x.tarih), src: SRC.harem, mid: !(+x.alis > 0), chg: k > 0 ? (a / k - 1) * 100 : undefined, prev: k > 0 ? k : undefined, low: +x.dusuk || undefined, high: +x.yuksek || undefined, kc: true};
}
/* canlidoviz Kapalıçarşı tabloları (HTML) */
const canliMemo = memo(60000);
const strip = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
async function canliTable(path) {
  return canliMemo(path, async () => {
    if (!havail('canli')) throw new Error('cooldown');
    const t0 = Date.now();
    try {
      const r = await fetch('https://canlidoviz.com' + path, {cache: 'no-store', credentials: 'omit'});
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const h = await r.text(), out = {};
      for (const m of h.matchAll(/<tr data-code="([^"]+)"[^>]*>([\s\S]*?)<\/tr>/g)) {
        const td = [...m[2].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(x => strip(x[1]));
        if (td.length >= 4) out[m[1]] = {name: td[0], bid: parseNum(td[1]), ask: parseNum(td[2]), chg: parseNum(td[3].replace('%', ''))};
      }
      if (!Object.keys(out).length) throw new Error('parse');
      hmark('canli', true, null, Date.now() - t0);
      return out;
    } catch (e) { hmark('canli', false, e.message); throw e; }
  });
}
function canliPick(tab, code, div) {
  const x = tab && tab[code];
  if (!x || !(x.ask > 0)) return null;
  const k = div || 1;
  return {bid: (x.bid > 0 ? x.bid : x.ask) / k, ask: x.ask / k, ts: Date.now(), src: SRC.canli, mid: !(x.bid > 0), chg: isFinite(x.chg) ? x.chg : undefined, kc: true};
}
/* doviz.com Kapalıçarşı (bağımsız akış): döviz tablosu ve gram altın */
const dvzMemo = memo(60000);
async function dvzPage(url, parse) {
  return dvzMemo(url, async () => {
    if (!havail('dovizcom')) throw new Error('cooldown');
    const t0 = Date.now();
    try {
      const r = await fetch(url, {cache: 'no-store', credentials: 'omit'});
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const out = parse(await r.text());
      if (!Object.keys(out).length) throw new Error('parse');
      hmark('dovizcom', true, null, Date.now() - t0);
      return out;
    } catch (e) { hmark('dovizcom', false, e.message); throw e; }
  });
}
const dvzFx = () => dvzPage('https://kur.doviz.com/kapalicarsi', h => {
  const out = {};
  for (const m of h.matchAll(/<tr data-name="([A-Z]{3}) - [^"]*">([\s\S]*?)<\/tr>/g)) {
    const td = [...m[2].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(x => strip(x[1]));
    if (td.length >= 3) out[m[1]] = {bid: parseNum(td[1]), ask: parseNum(td[2]), chg: td[3] ? parseNum(td[3].replace('%', '')) : NaN};
  }
  return out;
});
const dvzGold = () => dvzPage('https://altin.doviz.com/kapalicarsi', h => {
  const out = {};
  for (const m of h.matchAll(/data-socket-key="([^"]+)" data-socket-attr="(bid|ask|c)"[^>]*>([^<]*)</g)) {
    (out[m[1]] || (out[m[1]] = {}))[m[2]] = parseNum(m[3].replace('%', ''));
  }
  return out;
});
const dvzPick = (x, src) => (x && x.ask > 0 ? {bid: x.bid > 0 ? x.bid : x.ask, ask: x.ask, ts: Date.now(), src: SRC.dovizcom, mid: !(x.bid > 0), chg: isFinite(x.c != null ? x.c : x.chg) ? (x.c != null ? x.c : x.chg) : undefined, kc: true} : null);

async function kcQuote(code) {
  if (!TR_ON) return null;
  const g = KC_GOLD[code];
  if (g) {
    const direct = await chain([
      ['harem', async () => haremPick(await haremSnap(), g.h)],
      ['canli', async () => (g.c ? canliPick(await canliTable('/altin-fiyatlari/kapali-carsi'), g.c) : null)],
      ['dovizcom', async () => (g.d ? dvzPick((await dvzGold())[g.d]) : null)]
    ]);
    if (direct || !g.f) return direct;
    /* hesaplanan: Kapalıçarşı gram altın x standart has içerik */
    const gram = code === 'KCGRAM' ? null : await kcQuote('KCGRAM');
    return gram ? {...gram, bid: gram.bid * g.f, ask: gram.ask * g.f, prev: undefined, calc: true} : direct;
  }
  const c = code.slice(2);
  return chain([
    ['harem', async () => haremPick(await haremSnap(), `${c}TRY`)],
    ['canli', async () => canliPick(await canliTable('/doviz-kurlari/kapali-carsi'), c, c === 'JPY' ? 100 : 1)],
    ['dovizcom', async () => { const x = (await dvzFx())[c]; return x && c === 'JPY' && x.ask > 5 ? dvzPick({bid: x.bid / 100, ask: x.ask / 100, chg: x.chg}) : dvzPick(x); }]
  ]);
}
async function trQuote(A, B) {
  const q = await kcQuote(A);
  if (!q || B === 'TRY') return q;
  const y = await _fxQuoteBase('TRY', B);
  return y ? {...q, bid: q.bid * y.bid, ask: q.ask * y.ask, src: [q.src, y.src].join(' + '), chg: undefined} : y;
}
const _fxQuoteBase = fxQuote;
fxQuote = async function (A, B) { return isKC(A) ? trQuote(A, B) : _fxQuoteBase(A, B); };
const _fxChangeBase = fxChange;
fxChange = function (ref, A, B, q) {
  if (isKC(A)) return q && q.chg != null && isFinite(q.chg) && B === 'TRY' ? q.chg : null;
  return _fxChangeBase(ref, A, B, q);
};
const _fxHistBase = fxHist;
/* Kapalıçarşı için geçmiş veri kaynağı yok: grafik spot gram altın (ya da ilgili döviz) geçmişinden ölçeklenir */
fxHist = async function (A, B, r) {
  const g = KC_GOLD[A];
  if (g) { const h = await _fxHistBase(g.silver ? 'XAGG' : 'XAUG', 'TRY', r); return h && {...h, pts: h.pts.map(([t2, v]) => [t2, v * (g.f || 1)]), proxy: true}; }
  if (isKC(A)) { const h = await _fxHistBase(A.slice(2), B, r); return h && {...h, proxy: true}; }
  return _fxHistBase(A, B, r);
};
PROBES.harem = () => haremSnap().then(() => ({ok: true}));
PROBES.canli = () => fetch('https://canlidoviz.com/doviz-kurlari/kapali-carsi', {cache: 'no-store', credentials: 'omit'});
PROBES.dovizcom = () => fetch('https://kur.doviz.com/kapalicarsi', {cache: 'no-store', credentials: 'omit'});

/* ---------- günün hareketlileri: Binance -> Coinbase Exchange -> Kraken (UTC gün açılışına göre) ---------- */
const STABLE = new Set(['USDT', 'USDC', 'FDUSD', 'TUSD', 'DAI', 'USDP', 'BUSD', 'USDE', 'PYUSD', 'EUR', 'EURC', 'EURT', 'GBP', 'TRY', 'AEUR', 'USD1', 'XUSD', 'RLUSD', 'USDS', 'BFUSD']);
const movMemo = memo(120000);
const okBase = b => b && !STABLE.has(b) && !/(UP|DOWN|BULL|BEAR)$/.test(b) && /^[A-Z0-9]{2,10}$/.test(b);
async function movBinance() {
  const j = await net('binance', `${BIN_URL}ticker/24hr?type=MINI`, 15000);
  if (!Array.isArray(j)) return null;
  const rows = j.filter(x => x.symbol.endsWith('USDT') && +x.quoteVolume > 5e6).map(x => {
    const base = x.symbol.slice(0, -4), o = +x.openPrice, l = +x.lastPrice;
    return {base, last: l, pct: o > 0 ? (l / o - 1) * 100 : 0, vol: +x.quoteVolume};
  }).filter(x => okBase(x.base) && x.last > 0);
  return rows.length ? {rows, src: SRC.binance, basis: 'h24'} : null;
}
async function movCbx() {
  const j = await net('cbx', `${CBX_URL}stats`, 15000);
  if (!j || typeof j !== 'object') return null;
  const rows = Object.entries(j).filter(([k]) => k.endsWith('-USD')).map(([k, v]) => {
    const s = v.stats_24hour || {}, o = +s.open, l = +s.last;
    return {base: k.slice(0, -4), last: l, pct: o > 0 ? (l / o - 1) * 100 : 0, vol: +s.volume * l};
  }).filter(x => okBase(x.base) && x.last > 0 && x.vol > 1e6);
  return rows.length ? {rows, src: SRC.cbx, basis: 'h24'} : null;
}
async function movKraken() {
  const j = await net('kraken', KR_TICKER, 15000);
  if (!j || !j.result) return null;
  const rows = [];
  for (const [k, v] of Object.entries(j.result)) {
    if (!/USD$/.test(k) || /USDT|USDC/.test(k.slice(-4))) continue;
    let base = k.replace(/Z?USD$/, '').replace(/^X(?=[A-Z]{3}$)/, '');
    if (base === 'XBT') base = 'BTC'; if (base === 'XDG') base = 'DOGE';
    const l = +v.c[0], o = +v.o;
    if (okBase(base) && l > 0 && o > 0 && +v.v[1] * l > 1e6) rows.push({base, last: l, pct: (l / o - 1) * 100, vol: +v.v[1] * l});
  }
  return rows.length ? {rows, src: SRC.kraken, basis: 'today'} : null;
}
const movers = () => movMemo('m', () => chain([['binance', movBinance], ['cbx', movCbx], ['kraken', movKraken]]).then(r => { if (!r) throw new Error('movers'); return r; })).catch(() => null);

/* ---------- canlı kaynak grupları (kesinti bildirimi) ---------- */
const LIVE_GROUPS = {crypto: ['kraken', 'cbx', 'binance'], fx: ['sq', 'yahoo', 'cb']};
function haremStop() { const w = haremWs; haremWs = null; haremOk = false; if (w) { w.onclose = null; try { w.close(); } catch (e) {} } }
