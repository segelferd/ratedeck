/* RateDeck – popup ve arka plan servisinin ortak sabitleri, biçimlendirme ve veri katmanı. DOM kullanmaz.
   Kaynaklar (hepsi global, anahtarsız):
   - Kripto: Kraken WebSocket v2
   - Döviz & metal canlı alış/satış: Swissquote public BBO feed
   - Swissquote'ta olmayan kurlar: Coinbase exchange-rates (orta kur)
   - Önceki gün referansı (değişim yüzdesi): fawazahmed0 currency-api (jsDelivr / Cloudflare Pages) */
const WS_URL = 'wss://ws.kraken.com/v2';
const SQ_URL = 'https://forex-data-feed.swissquote.com/public-quotes/bboquotes/instrument/';
const CB_RATES = 'https://api.coinbase.com/v2/exchange-rates?currency=USD';
const CB_CUR = 'https://api.coinbase.com/v2/currencies';
const OZ = 31.1034768;
const KR_OHLC = 'https://api.kraken.com/0/public/OHLC';

const DEF_ITEMS = ['c:BTC/USD', 'c:ETH/USD', 'c:SOL/USD', 'f:EUR/USD', 'f:GBP/USD', 'f:XAU/USD'];
const DEF_BADGE = 'c:BTC/USD';
const DEF_FXQ = 'USD';

const CN = CN_MAP();
function CN_MAP() { return {BTC:'Bitcoin',ETH:'Ethereum',SOL:'Solana',XRP:'XRP',USDT:'Tether',USDC:'USD Coin',DOGE:'Dogecoin',ADA:'Cardano',TRX:'TRON',AVAX:'Avalanche',LINK:'Chainlink',TON:'Toncoin',DOT:'Polkadot',LTC:'Litecoin',BCH:'Bitcoin Cash',SHIB:'Shiba Inu',XLM:'Stellar',SUI:'Sui',PEPE:'Pepe',UNI:'Uniswap',NEAR:'NEAR Protocol',APT:'Aptos',ATOM:'Cosmos',XMR:'Monero',ETC:'Ethereum Classic',ARB:'Arbitrum',OP:'Optimism',AAVE:'Aave',FIL:'Filecoin',HBAR:'Hedera',ALGO:'Algorand',INJ:'Injective',RENDER:'Render',TIA:'Celestia',WIF:'dogwifhat',BONK:'Bonk',PAXG:'PAX Gold',XAUT:'Tether Gold',POL:'Polygon',MATIC:'Polygon',KAS:'Kaspa',ICP:'Internet Computer',SEI:'Sei',ENA:'Ethena',JUP:'Jupiter',FET:'Fetch.ai',GRT:'The Graph',MKR:'Maker',SAND:'The Sandbox',MANA:'Decentraland',AXS:'Axie Infinity',CRV:'Curve',COMP:'Compound',LDO:'Lido DAO',XTZ:'Tezos',EOS:'EOS',TAO:'Bittensor',ONDO:'Ondo',HYPE:'Hyperliquid',TRUMP:'Official Trump',FLOKI:'Floki',DAI:'Dai'}; }
const POP = ['BTC','ETH','SOL','XRP','USDT','USDC','DOGE','ADA','TRX','AVAX','LINK','TON','DOT','LTC','BCH','SHIB','XLM','SUI','PEPE','UNI','NEAR','APT','ATOM','XMR','ETC','ARB','OP','AAVE','FIL','HBAR','ALGO','INJ','RENDER','TIA','WIF','BONK','PAXG'];
const CC = {BTC:'#f7931a',ETH:'#627eea',SOL:'#1fc79a',XRP:'#3b4a5a',USDT:'#26a17b',USDC:'#2775ca',DOGE:'#c2a633',ADA:'#0033ad',TRX:'#ef0027',AVAX:'#e84142',LINK:'#2a5ada',TON:'#0098ea',DOT:'#e6007a',LTC:'#345d9d',BCH:'#0ac18e',SHIB:'#e44c1f',XLM:'#14b6e7',PEPE:'#4a9d3f',UNI:'#ff007a',XMR:'#f26822',ATOM:'#2e3148',PAXG:'#c9a227'};
const METALS = {XAU:{k:'gold',n:'ounce',ic:'Au'},XAG:{k:'silver',n:'ounce',ic:'Ag'},XPT:{k:'platinum',n:'ounce',ic:'Pt'},XPD:{k:'palladium',n:'ounce',ic:'Pd'},XAUG:{k:'gold',n:'gram24',ic:'Au',g:'XAU'},XAGG:{k:'silver',n:'gram',ic:'Ag',g:'XAG'}};
const SYM = {USD:'$',EUR:'€',GBP:'£',CHF:'₣',JPY:'¥',CNY:'¥',RUB:'₽',INR:'₹',KRW:'₩',ILS:'₪',UAH:'₴',KZT:'₸',AZN:'₼',GEL:'₾',PHP:'₱',VND:'₫',TRY:'₺',BTC:'₿',ETH:'Ξ',USDT:'₮',CAD:'$',AUD:'$',NZD:'$',HKD:'$',SGD:'$',PLN:'zł',THB:'฿',NGN:'₦'};
const FXC = {USD:'#22a06b',EUR:'#3b6fd8',GBP:'#7c4dcc',CHF:'#d14343',JPY:'#bc002d',CNY:'#de2910',CAD:'#d52b1e',AUD:'#00843d',TRY:'#e30a17',RUB:'#3a5ba0'};

/* ---------- biçimlendirme (fmt, pctText, numParts i18n.js'te) ---------- */
const cdecBasic = v => (v >= 1 ? 2 : v >= .01 ? 4 : v >= .0001 ? 6 : 8);
function fxdec(v) {
  if (v >= 1000) return 2;
  if (v >= 1) return Math.max(2, 6 - String(Math.floor(v)).length);
  return v >= .1 ? 5 : v >= .01 ? 6 : 8;
}
const symOf = q => SYM[q] || '';
const metalTitle = a => t(METALS[a].k);
const metalSub = a => t(METALS[a].n);
const fxTitle = a => (typeof KC_GOLD !== 'undefined' && KC_GOLD[a] ? KC_GOLD[a].t : typeof isKC === 'function' && isKC(a) ? a.slice(2) : METALS[a] ? metalTitle(a) : a);
const fxSub = a => (typeof isKC === 'function' && isKC(a) ? (KC_GOLD[a] ? kcName(a) : curName(a.slice(2))) + ' · Kapalıçarşı' : METALS[a] ? metalSub(a) : curName(a));

function itemLabel(id) {
  const [a, b] = id.slice(2).split('/');
  if (id[0] === 'c') return `${a}/${b}`;
  if (typeof isKC === 'function' && isKC(a)) return `${fxTitle(a)}/${b} · Kapalıçarşı`;
  const m = METALS[a];
  return m ? `${metalTitle(a)} (${t(m.g ? 'wGram' : 'wOunce')})/${b}` : `${a}/${b}`;
}
function priceText(id, v) {
  const q = id.slice(2).split('/')[1];
  const d = id[0] === 'c' ? cdecBasic(v) : fxdec(v);
  return `${symOf(q)}${fmt(v, d)}${symOf(q) ? '' : ' ' + q}`;
}

/* Rozet en fazla 4 karakter: 46860 -> 47K, 1455 -> 1455, 62.89 -> 62,9, 1.0828 -> 1,08 */
/* Sıfıra doğru kes (yukarı yuvarlama 29,5K'yı 30K gösteriyordu; en çok eleştirilen davranış) */
function truncTo(x, d) { const p = Math.pow(10, d); return (Math.trunc(x * p * (1 + 1e-12)) / p).toFixed(d); }
function badgeText(v) {
  const a = Math.abs(v), sg = v < 0 ? -1 : 1;
  let s;
  if (a >= 1e6) s = Math.trunc(v / 1e6) + 'M';
  else if (a >= 1e4) s = Math.trunc(v / 1e3) + 'K';
  else if (a >= 100) s = String(Math.trunc(v));
  else if (a >= 10) s = truncTo(v, 1);
  else if (a >= 0.01) s = truncTo(v, 2);
  else s = v > 0 ? '<' + decSep() + '01' : '0';
  return s.replace('.', decSep());
}
/* Simgeye çizilecek değer: 3 anlamlı basamak, kesilerek; ek (K/M/B) ayrı ve küçük çizilir */
function iconParts(v) {
  const a = Math.abs(v), sig3 = x => truncTo(x, x >= 100 ? 0 : x >= 10 ? 1 : 2);
  let m, s = '';
  if (a >= 1e9) { m = sig3(v / 1e9); s = 'B'; }
  else if (a >= 1e6) { m = sig3(v / 1e6); s = 'M'; }
  else if (a >= 1e4) { m = sig3(v / 1e3); s = 'K'; }
  else if (a >= 1000) m = String(Math.trunc(v));
  else if (a >= 1) m = sig3(v);
  else if (a >= 0.01) m = truncTo(v, 3);
  else m = v > 0 ? '<0.01' : '0';
  return {m: m.replace('.', decSep()), s};
}
let _bfont = null;
function badgeFont() {
  if (_bfont) return _bfont;
  _bfont = (async () => {
    try {
      const set = typeof document !== 'undefined' ? document.fonts : self.fonts;
      const f = new FontFace('RDNum', `url(${chrome.runtime.getURL('fonts/inter-latin-700-normal.woff2')})`, {weight: '700'});
      await f.load(); set.add(f); return true;
    } catch (e) { return false; }
  })();
  return _bfont;
}
function drawPriceIcon(S, parts, dir, light) {
  const cv = new OffscreenCanvas(S, S), c = cv.getContext('2d'), u = S / 16, r = 3 * u;
  const tile = light ? '#e3e7ee' : '#0f1420', ink = light ? '#0b0f17' : '#ffffff';
  const col = dir > 0 ? (light ? '#15803d' : '#22c55e') : dir < 0 ? (light ? '#c0262d' : '#ef4444') : (light ? '#64748b' : '#94a3b8');
  const path = () => { c.beginPath(); c.moveTo(r, 0); c.arcTo(S, 0, S, S, r); c.arcTo(S, S, 0, S, r); c.arcTo(0, S, 0, 0, r); c.arcTo(0, 0, S, 0, r); c.closePath(); };
  path(); c.fillStyle = tile; c.fill();
  const barH = 2 * u, px = 12.5 * u, spx = px * 0.66, fam = 'RDNum, Inter, system-ui, sans-serif';
  c.font = `700 ${px}px ${fam}`; const wm = c.measureText(parts.m).width;
  c.font = `700 ${spx}px ${fam}`; const ws = parts.s ? c.measureText(parts.s).width + 0.3 * u : 0;
  const k = Math.min(1, (S - 1 * u) / (wm + ws));
  const base = (S - barH) / 2 + px * 0.36;
  c.save(); c.translate(S / 2 - (wm + ws) * k / 2, base); c.scale(k, 1); c.fillStyle = ink; c.textBaseline = 'alphabetic';
  c.font = `700 ${px}px ${fam}`; c.fillText(parts.m, 0, 0);
  if (parts.s) { c.font = `700 ${spx}px ${fam}`; c.fillText(parts.s, wm + 0.3 * u, 0); }
  c.restore();
  c.save(); path(); c.clip(); c.fillStyle = col; c.fillRect(0, S - barH, S, barH); c.restore();
  return c.getImageData(0, 0, S, S);
}
/* 16 px simge (100% ekran ölçeği) için piksel yazı tipi: kenar yumuşatma yok, her piksel tam.
   Vektör yazı 16 px'de bulanıklaşıp okunmuyordu (Patron'un ekran görüntüsü, 1.6.0). */
const PF4 = {
'0':['.##.','#..#','#..#','#..#','#..#','#..#','#..#','#..#','.##.'],
'1':['..#.','.##.','#.#.','..#.','..#.','..#.','..#.','..#.','.###'],
'2':['.##.','#..#','...#','...#','..#.','.#..','#...','#...','####'],
'3':['.##.','#..#','...#','...#','.##.','...#','...#','#..#','.##.'],
'4':['...#','..##','.#.#','#..#','#..#','####','...#','...#','...#'],
'5':['####','#...','#...','###.','...#','...#','...#','#..#','.##.'],
'6':['.##.','#..#','#...','#...','###.','#..#','#..#','#..#','.##.'],
'7':['####','...#','...#','..#.','..#.','.#..','.#..','.#..','.#..'],
'8':['.##.','#..#','#..#','#..#','.##.','#..#','#..#','#..#','.##.'],
'9':['.##.','#..#','#..#','#..#','.###','...#','...#','#..#','.##.'],
'K':['#..#','#..#','#.#.','##..','##..','#.#.','#..#','#..#','#..#'],
'M':['#..#','####','####','#..#','#..#','#..#','#..#','#..#','#..#'],
'B':['###.','#..#','#..#','###.','#..#','#..#','#..#','#..#','###.'],
'-':['....','....','....','....','####','....','....','....','....'],
'<':['....','....','...#','..#.','.#..','..#.','...#','....','....'],
};
const PF3 = {
'0':['###','#.#','#.#','#.#','#.#','#.#','#.#','#.#','###'],
'1':['.#.','##.','.#.','.#.','.#.','.#.','.#.','.#.','###'],
'2':['###','..#','..#','..#','###','#..','#..','#..','###'],
'3':['###','..#','..#','..#','###','..#','..#','..#','###'],
'4':['#.#','#.#','#.#','#.#','###','..#','..#','..#','..#'],
'5':['###','#..','#..','#..','###','..#','..#','..#','###'],
'6':['###','#..','#..','#..','###','#.#','#.#','#.#','###'],
'7':['###','..#','..#','..#','.#.','.#.','.#.','.#.','.#.'],
'8':['###','#.#','#.#','#.#','###','#.#','#.#','#.#','###'],
'9':['###','#.#','#.#','#.#','###','..#','..#','..#','###'],
'K':['#.#','#.#','##.','##.','#..','##.','##.','#.#','#.#'],
'M':['#.#','###','###','#.#','#.#','#.#','#.#','#.#','#.#'],
'B':['##.','#.#','#.#','##.','#.#','#.#','#.#','#.#','##.'],
'-':['...','...','...','...','###','...','...','...','...'],
'<':['...','...','..#','.#.','#..','.#.','..#','...','...'],
};
function pixCols(txt, F) {
  const cols = [], w = F['0'][0].length, ch = [...txt], blank = () => Array(9).fill(0);
  ch.forEach((c, i) => {
    if (c === '.' || c === ',') { const d = blank(); d[8] = 1; if (c === ',') d[7] = 1; cols.push(d); }
    else { const g = F[c]; if (!g) return; for (let x = 0; x < w; x++) cols.push(g.map(r => r[x] === '#' ? 1 : 0)); }
    if (i < ch.length - 1) cols.push(blank());
  });
  return cols;
}
/* 16 px'e sığan en uzun hali: önce 4 px, sonra 3 px genişlikte rakam; sığmazsa son ondalık atılır (kesme, yuvarlama yok) */
function pixFit(m) {
  let t = m;
  for (;;) {
    for (const F of [PF4, PF3]) { const c = pixCols(t, F); if (c.length <= 16) return c; }
    if (!/[.,]\d/.test(t)) return pixCols(t, PF3).slice(0, 16);
    t = t.slice(0, -1).replace(/[.,]$/, '');
  }
}
function drawPixIcon(m, dir, light) {
  const S = 16, cv = new OffscreenCanvas(S, S), c = cv.getContext('2d');
  const cols = pixFit(m);
  c.fillStyle = light ? '#e3e7ee' : '#0f1420';
  c.beginPath(); c.moveTo(2, 0); c.arcTo(S, 0, S, S, 2); c.arcTo(S, S, 0, S, 2); c.arcTo(0, S, 0, 0, 2); c.arcTo(0, 0, S, 0, 2); c.closePath(); c.fill();
  const x0 = Math.floor((S - cols.length) / 2), y0 = 2;
  c.fillStyle = light ? '#0b0f17' : '#ffffff';
  cols.forEach((col, x) => col.forEach((on, y) => { if (on) c.fillRect(x0 + x, y0 + y, 1, 1); }));
  c.fillStyle = dir > 0 ? (light ? '#15803d' : '#22c55e') : dir < 0 ? (light ? '#c0262d' : '#ef4444') : (light ? '#64748b' : '#94a3b8');
  c.fillRect(1, 13, S - 2, 2);
  return c.getImageData(0, 0, S, S);
}
const DEF_ICON = {16: 'icons/16.png', 32: 'icons/32.png', 48: 'icons/48.png', 128: 'icons/128.png'};
let _iconOn = false;
async function paintBadge(info) {
  try {
    if (!info) {
      await chrome.action.setBadgeText({text: ''});
      if (_iconOn) { await chrome.action.setIcon({path: DEF_ICON}); _iconOn = false; }
      await chrome.action.setTitle({title: t('app')});
      return;
    }
    const p = info.pct;
    const o = await chrome.storage.local.get({bstyle: 'icon', bth: 'auto', uiDark: true});
    let drawn = false;
    if (o.bstyle !== 'badge' && typeof OffscreenCanvas !== 'undefined') {
      try {
        await badgeFont();
        const light = o.bth === 'light' || (o.bth === 'auto' && o.uiDark === false);
        const parts = iconParts(info.v), dir = p > 0 ? 1 : p < 0 ? -1 : 0, imageData = {};
        imageData[16] = drawPixIcon(parts.m, dir, light);
        for (const S of [24, 32]) imageData[S] = drawPriceIcon(S, parts, dir, light);
        await chrome.action.setIcon({imageData});
        await chrome.action.setBadgeText({text: ''});
        _iconOn = true; drawn = true;
      } catch (e) { drawn = false; }
    }
    if (!drawn) {
      if (_iconOn) { await chrome.action.setIcon({path: DEF_ICON}); _iconOn = false; }
      await chrome.action.setBadgeText({text: badgeText(info.v)});
      await chrome.action.setBadgeBackgroundColor({color: p > 0 ? '#15803d' : p < 0 ? '#b91c1c' : '#475569'});
      if (chrome.action.setBadgeTextColor) await chrome.action.setBadgeTextColor({color: '#ffffff'});
    }
    const ch = p == null ? '' : `  (${t(info.pctKey)} ${pctText(p)})`;
    await chrome.action.setTitle({title: `${itemLabel(info.id)}  ${priceText(info.id, info.v)}${ch}\n${t('app')}`});
  } catch (e) { /* rozet hatası paneli bozmasın */ }
}

/* ---------- birim listesi (Coinbase para birimleri, arama için) ---------- */
let _cur = null;
async function cbCurrencies() {
  if (_cur) return _cur;
  try {
    const r = await fetch(CB_CUR);
    const j = await r.json();
    if (j && Array.isArray(j.data)) _cur = j.data.map(c => ({id: c.id, name: c.name}));
  } catch (e) {}
  return _cur;
}
async function pruneHist() {
  try {
    const all = await chrome.storage.local.get(null);
    const keep = new Set(lastDates(32).map(d => 'fxd:' + d));
    /* günlük kurlar 32 gün; grafik önbelleği (hc1) 3 gün; 1.6.1 öncesi kart önbelleği (hk2) artık kullanılmıyor */
    const old = Object.keys(all).filter(k => (k.startsWith('fxd:') && !keep.has(k)) || k.startsWith('hk2:') ||
      (k.startsWith('hc1:') && !(all[k] && all[k].t > Date.now() - 3 * 864e5)));
    if (old.length) await chrome.storage.local.remove(old);
  } catch (e) {}
}

/* ---------- sayı okuma ve metinden fiyat çıkarma ---------- */
/* "1.234,56" "1,234.56" "49,90" "0.125" "1 234" -> sayı */
function parseNum(str) {
  const s = String(str || '').replace(/[\s'’  ]/g, '').replace(/[^\d.,-]/g, '');
  if (!s) return NaN;
  const lc = Math.max(s.lastIndexOf(','), s.lastIndexOf('.'));
  if (lc < 0) return +s;
  const sep = s[lc], other = sep === ',' ? '.' : ',';
  const ip = s.slice(0, lc), fp = s.slice(lc + 1);
  const onlyOne = !s.includes(other) && s.indexOf(sep) === lc;
  if (onlyOne && fp.length === 3 && ip.replace('-', '') !== '0') return +(ip + fp);
  return +(ip.replace(/[.,]/g, '') + '.' + fp);
}
const CUR_SIGNS = [['us$', 'USD'], ['$', 'USD'], ['€', 'EUR'], ['£', 'GBP'], ['₺', 'TRY'], ['¥', 'JPY'], ['₽', 'RUB'], ['₹', 'INR'], ['₩', 'KRW'], ['₿', 'BTC'], ['₴', 'UAH'], ['₼', 'AZN']];
const CUR_WORDS = {tl: 'TRY', ytl: 'TRY', lira: 'TRY', dolar: 'USD', dollar: 'USD', dollars: 'USD', euro: 'EUR', euros: 'EUR', avro: 'EUR', sterlin: 'GBP', pound: 'GBP', pounds: 'GBP', yen: 'JPY', frank: 'CHF', franc: 'CHF', ruble: 'RUB', bitcoin: 'BTC', altin: 'XAUG', gold: 'XAU'};
function parsePrice(text) {
  const s = String(text || '').slice(0, 120);
  let cur = null;
  for (const m of s.toUpperCase().matchAll(/(?:^|[^A-Z])([A-Z]{3,5})(?=$|[^A-Z])/g)) {
    const c = m[1];
    if (c === 'TL') continue;
    if ((typeof isFx === 'function' && isFx(c)) || CN[c]) { cur = c; break; }
  }
  if (!cur) { const low = s.toLowerCase(); for (const [k, c] of CUR_SIGNS) if (low.includes(k)) { cur = c; break; } }
  if (!cur) {
    const low = s.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '');
    for (const w of low.split(/[^a-z]+/)) if (CUR_WORDS[w]) { cur = CUR_WORDS[w]; break; }
  }
  const nm = s.match(/-?\d[\d.,\s'’  ]*\d|\d/);
  const amt = nm ? parseNum(nm[0]) : NaN;
  return {amt: isFinite(amt) && amt > 0 ? amt : 1, cur};
}
/* Kısa sayı: 47.288 / 41.750, küçükse ondalıklı */
const fmtShort = v => fmt(v, v >= 1000 ? 0 : v >= 1 ? 2 : cdecBasic(v));

/* ---------- Türkiye paketi: yalnızca Kapalıçarşı fiyatları (isteğe bağlı, varsayılan kapalı) ----------
   h: Harem Altın anahtarı, c: canlidoviz kodu, d: doviz.com anahtarı, f: Kapalıçarşı gram altına göre has içerik (hesaplanan yedek) */
const KC_GOLD = {
  KCGRAM: {t: 'GRAM', n: 'Gram altın', h: 'KULCEALTIN', c: 'GAU', d: '20-gram-altin', f: 1, ic: 'Au'},
  KCHAS: {t: 'HAS', n: 'Has altın', h: 'ALTIN', c: 'XHGLD', f: 1, ic: 'Au'},
  KCCEYREK: {t: 'ÇEYREK', n: 'Çeyrek altın (yeni)', h: 'CEYREK_YENI', c: 'C', f: 1.604, ic: '¼'},
  KCCEYREKE: {t: 'ÇEYREK (E)', n: 'Çeyrek altın (eski)', h: 'CEYREK_ESKI', c: 'CE', f: 1.604, ic: '¼'},
  KCYARIM: {t: 'YARIM', n: 'Yarım altın (yeni)', h: 'YARIM_YENI', c: 'Y', f: 3.208, ic: '½'},
  KCYARIME: {t: 'YARIM (E)', n: 'Yarım altın (eski)', h: 'YARIM_ESKI', c: 'YE', f: 3.208, ic: '½'},
  KCTAM: {t: 'TAM', n: 'Tam altın (yeni)', h: 'TEK_YENI', c: 'T', f: 6.427, ic: '1'},
  KCTAME: {t: 'TAM (E)', n: 'Tam altın (eski)', h: 'TEK_ESKI', c: 'TE', f: 6.427, ic: '1'},
  KCATA: {t: 'ATA', n: 'Ata altın (yeni)', h: 'ATA_YENI', c: 'ATA', f: 6.61, ic: 'A'},
  KCATAE: {t: 'ATA (E)', n: 'Ata altın (eski)', h: 'ATA_ESKI', c: 'ATAE', f: 6.61, ic: 'A'},
  KCGREMSE: {t: 'GREMSE', n: 'Gremse altın (yeni)', h: 'GREMESE_YENI', c: 'GR', f: 16.07, ic: 'G'},
  KCGREMSEE: {t: 'GREMSE (E)', n: 'Gremse altın (eski)', h: 'GREMESE_ESKI', c: 'GRE', f: 16.07, ic: 'G'},
  KCBESLI: {t: 'BEŞLİ', n: 'Beşli ata (yeni)', h: 'ATA5_YENI', f: 33.05, ic: '5'},
  KC22: {t: '22 AYAR', n: '22 ayar altın (gram)', h: 'AYAR22', c: '22', f: 0.916, ic: '22'},
  KC14: {t: '14 AYAR', n: '14 ayar altın (gram)', h: 'AYAR14', c: '14', f: 0.585, ic: '14'},
  KCGUMUS: {t: 'GÜMÜŞ', n: 'Gram gümüş', h: 'GUMUSTRY', c: 'GAG', ic: 'Ag', silver: true}
};
const KC_FX = ['USD', 'EUR', 'GBP', 'CHF', 'CAD', 'AUD', 'JPY', 'SAR', 'KWD', 'DKK', 'SEK', 'NOK', 'AED', 'RUB'];
const isKC = c => !!KC_GOLD[c] || (c.startsWith('KC') && KC_FX.includes(c.slice(2)));
const isTR = isKC;
/* Kapalıçarşı ürün adları: Türkçe dışındaki dillerde açıklama çevrilir, kısa ad (ÇEYREK, ATA) özel ad olarak kalır */
const KC_I18N = {
  en: {GRAM: 'Gram gold', HAS: 'Fine gold (24k)', CEYREK: 'Quarter gold', YARIM: 'Half gold', TAM: 'Full gold', ATA: 'Ata gold coin', GREMSE: 'Gremse gold', BESLI: 'Five-coin Ata', 22: '22 karat gold (gram)', 14: '14 karat gold (gram)', GUMUS: 'Gram silver', yeni: 'new', eski: 'old'},
  de: {GRAM: 'Gramm Gold', HAS: 'Feingold (24 K)', CEYREK: 'Viertel-Goldmünze', YARIM: 'Halbe Goldmünze', TAM: 'Ganze Goldmünze', ATA: 'Ata-Goldmünze', GREMSE: 'Gremse-Goldmünze', BESLI: 'Fünffach-Ata', 22: '22 Karat Gold (Gramm)', 14: '14 Karat Gold (Gramm)', GUMUS: 'Gramm Silber', yeni: 'neu', eski: 'alt'},
  es: {GRAM: 'Gramo de oro', HAS: 'Oro fino (24 k)', CEYREK: 'Cuarto de oro', YARIM: 'Medio oro', TAM: 'Oro entero', ATA: 'Moneda Ata de oro', GREMSE: 'Oro Gremse', BESLI: 'Ata quíntuple', 22: 'Oro de 22 quilates (gramo)', 14: 'Oro de 14 quilates (gramo)', GUMUS: 'Gramo de plata', yeni: 'nueva', eski: 'antigua'},
  fr: {GRAM: 'Gramme d\u2019or', HAS: 'Or fin (24 carats)', CEYREK: 'Quart d\u2019or', YARIM: 'Demi-pièce d\u2019or', TAM: 'Pièce d\u2019or entière', ATA: 'Pièce Ata en or', GREMSE: 'Or Gremse', BESLI: 'Ata quintuple', 22: 'Or 22 carats (gramme)', 14: 'Or 14 carats (gramme)', GUMUS: 'Gramme d\u2019argent', yeni: 'nouvelle', eski: 'ancienne'}
};
function kcName(c) {
  const g = KC_GOLD[c];
  if (!g) return `${c.slice(2)} · ${curName(c.slice(2))}`;
  const L = (typeof LANG !== 'undefined' && LANG) || 'tr', T = KC_I18N[L];
  if (!T) return g.n;
  const base = c.slice(2).replace(/E$/, m => (/^(CEYREK|YARIM|TAM|ATA|GREMSE)E$/.test(c.slice(2)) ? '' : m));
  const name = T[base]; if (!name) return g.n;
  const old = /^(CEYREK|YARIM|TAM|ATA|GREMSE)E$/.test(c.slice(2)), neu = /\(yeni\)/.test(g.n);
  return name + (old ? ` (${T.eski})` : neu ? ` (${T.yeni})` : '');
}
const TR_ORIGINS = ['https://canlidoviz.com/*', 'https://kur.doviz.com/*', 'https://altin.doviz.com/*', 'https://hrmsocketonly.haremaltin.com/*'];

/* Tarayıcı bölgesine göre yerel para birimi (çeviri baloncuğu varsayılanı) */
function regionCur() {
  const reg = (String((self.navigator && navigator.language) || 'en-US').split('-')[1] || '').toUpperCase();
  const map = {TR: 'TRY', US: 'USD', GB: 'GBP', DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR', AT: 'EUR', BE: 'EUR', IE: 'EUR', PT: 'EUR', FI: 'EUR', GR: 'EUR', CH: 'CHF', JP: 'JPY', CN: 'CNY', CA: 'CAD', AU: 'AUD', RU: 'RUB', IN: 'INR', AZ: 'AZN', SE: 'SEK', NO: 'NOK', DK: 'DKK', PL: 'PLN', MX: 'MXN', BR: 'BRL', AE: 'AED', SA: 'SAR'};
  return map[reg] || 'USD';
}
function defTargets() { const r = regionCur(); return [r, r === 'USD' ? 'EUR' : 'USD']; }

/* Tutar biçimi (çevirici, portföy, baloncuk): fiat 2 ondalık, kripto ve küçük değerler daha hassas */
function amtDecFor(code, v) {
  const a = Math.abs(v);
  const fx = typeof isFx === 'function' ? isFx(code) || (typeof isKC === 'function' && isKC(code)) : !!SYM[code];
  if (fx) return a >= 1 ? 2 : METALS[code] ? 4 : fxdec(a || 1);
  return a >= 1000 ? 2 : a >= 1 ? 4 : cdecBasic(a || 1);
}
function amountText(code, v) { const s = symOf(code); return `${s}${fmt(v, amtDecFor(code, v))}${s ? '' : ' ' + unitShortText(code)}`; }
function unitShortText(c) {
  if (typeof KC_GOLD !== 'undefined' && KC_GOLD[c]) return KC_GOLD[c].t;
  if (typeof isKC === 'function' && isKC(c)) return c.slice(2);
  return METALS[c] ? `${metalTitle(c)} (${t(METALS[c].g ? 'wGram' : 'wOunce')})` : c;
}

/* ---------- v1.3.1: ayarlar yerelde, Google hesabı (chrome.storage.sync) yalnızca yedek için ---------- */
const SET_KEYS = ['items', 'badges', 'fxq', 'view', 'theme', 'lang', 'spark', 'alerts', 'hold', 'pcur', 'sortBy', 'cmode', 'cfee', 'cman', 'ctgts', 'trPack', 'hnotif', 'bstyle', 'bth'];
const BK_CHUNK = 2400;   /* eşitleme her kayıt için 8 KB sınırlı; çok baytlı karakterlere karşı geniş pay */
const BK_MAX = 90000;
const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

/* Eski sürümden (ayarlar sync'te) bir kez yerel depoya taşı */
let MIG_P = null;
function migrateToLocal() { return MIG_P || (MIG_P = migrateOnce().catch(() => false)); }
async function migrateOnce() {
  const l = await chrome.storage.local.get(['mig131', 'devId']);
  if (l.mig131) return false;
  const s = await chrome.storage.sync.get(null);
  const o = {mig131: true, devId: l.devId || rid(), installT: Date.now()};
  let had = false;
  for (const k of SET_KEYS) if (s[k] !== undefined) { o[k] = s[k]; had = true; }
  if (s.badges === undefined && typeof s.badge === 'string') { o.badges = s.badge ? [s.badge] : []; had = true; }
  if (!had) o.fresh = true;   /* ilk kurulum: hesapta yedek varsa sunulacak */
  await chrome.storage.local.set(o);
  try { await chrome.storage.sync.remove([...SET_KEYS, 'badge']); } catch (e) {}
  return true;
}
async function collectSettings() {
  const loc = await chrome.storage.local.get(SET_KEYS);
  const data = {};
  for (const k of SET_KEYS) if (loc[k] !== undefined) data[k] = loc[k];
  return data;
}
async function cloudBackup(force) {
  const st = await chrome.storage.local.get({bkAuto: true, devId: ''});
  if (!force && st.bkAuto === false) return null;
  const json = JSON.stringify(await collectSettings());
  if (json.length > BK_MAX) throw new Error('size');
  const parts = [];
  for (let i = 0; i < json.length; i += BK_CHUNK) parts.push(json.slice(i, i + BK_CHUNK));
  const meta = {t: Date.now(), n: parts.length, dev: st.devId, ver: (chrome.runtime.getManifest && chrome.runtime.getManifest().version) || '', size: json.length};
  const o = {bk_meta: meta};
  parts.forEach((p, i) => { o['bk_' + i] = p; });
  await chrome.storage.sync.set(o);
  const all = await chrome.storage.sync.get(null);
  const stale = Object.keys(all).filter(k => /^bk_\d+$/.test(k) && +k.slice(3) >= parts.length);
  if (stale.length) await chrome.storage.sync.remove(stale);
  await chrome.storage.local.set({bkLast: meta.t, bkErr: '', bkDirty: false, fresh: false});
  return meta;
}
async function cloudMeta() { try { return (await chrome.storage.sync.get('bk_meta')).bk_meta || null; } catch (e) { return null; } }
async function cloudRead() {
  const meta = await cloudMeta();
  if (!meta || !(meta.n > 0)) return null;
  const keys = Array.from({length: meta.n}, (_, i) => 'bk_' + i);
  const got = await chrome.storage.sync.get(keys);
  if (keys.some(k => typeof got[k] !== 'string')) return null;
  try { return {meta, data: JSON.parse(keys.map(k => got[k]).join(''))}; } catch (e) { return null; }
}
/* Gelen veriyi doğrula: bilinmeyen anahtarlar ve hatalı tipler atılır */
function cleanSettings(d) {
  if (!d || typeof d !== 'object') return null;
  const ID = /^[cf]:[A-Z0-9]+\/[A-Z0-9]+$/, o = {};
  if (Array.isArray(d.items)) o.items = d.items.filter(x => typeof x === 'string' && ID.test(x)).slice(0, 200);
  if (Array.isArray(d.badges)) o.badges = d.badges.filter(x => typeof x === 'string' && ID.test(x));
  if (Array.isArray(d.alerts)) o.alerts = d.alerts.filter(a => a && typeof a.item === 'string' && ID.test(a.item) && ['gt', 'lt', 'pct'].includes(a.op) && +a.v > 0).slice(0, 300);
  if (d.hold && typeof d.hold === 'object') { o.hold = {}; for (const [k, v] of Object.entries(d.hold)) if (ID.test(k) && v && +v.q > 0) o.hold[k] = {q: +v.q, c: +v.c > 0 ? +v.c : 0}; }
  if (d.cman && typeof d.cman === 'object') { o.cman = {}; for (const [k, v] of Object.entries(d.cman)) if (/^[A-Z0-9]+>[A-Z0-9]+$/.test(k) && +v > 0) o.cman[k] = +v; }
  for (const k of ['fxq', 'pcur']) if (typeof d[k] === 'string' && /^[A-Z0-9]{2,8}$/.test(d[k])) o[k] = d[k];
  if (['cards', 'list'].includes(d.view)) o.view = d.view;
  if (['icon', 'badge'].includes(d.bstyle)) o.bstyle = d.bstyle;
  if (['auto', 'dark', 'light'].includes(d.bth)) o.bth = d.bth;
  if (['dark', 'light', 'system'].includes(d.theme)) o.theme = d.theme;
  if (d.lang === 'auto' || (typeof d.lang === 'string' && DICT[d.lang])) o.lang = d.lang;
  if (['manual', 'desc', 'asc', 'name'].includes(d.sortBy)) o.sortBy = d.sortBy;
  if (['market', 'fee', 'manual'].includes(d.cmode)) o.cmode = d.cmode;
  if (isFinite(+d.cfee) && +d.cfee >= 0 && +d.cfee < 100) o.cfee = +d.cfee;
  if (Array.isArray(d.ctgts)) o.ctgts = d.ctgts.filter(x => typeof x === 'string' && /^[A-Z0-9]{2,8}$/.test(x)).slice(0, 3);
  for (const k of ['spark', 'trPack', 'hnotif']) if (typeof d[k] === 'boolean') o[k] = d[k];
  return Object.keys(o).length ? o : null;
}
async function applySettings(d) {
  const o = cleanSettings(d);
  if (!o) return null;
  let trDropped = false;
  if (o.trPack) {
    let ok = false;
    try { ok = await chrome.permissions.contains({origins: TR_ORIGINS}); } catch (e) {}
    if (!ok) { o.trPack = false; trDropped = true; if (o.items) o.items = o.items.filter(id => !isKC(id.slice(2).split('/')[0])); }
  }
  /* tam değiştirme: yedekte olmayan ayarlar varsayılana döner */
  const miss = SET_KEYS.filter(k => o[k] === undefined);
  if (miss.length) await chrome.storage.local.remove(miss);
  await chrome.storage.local.set({...o, fresh: false});
  return {o, trDropped};
}

/* Otomatik yedek: arka plan her turda çağırır. Yeni kurulumda hesapta başka cihazın yedeği varsa,
   kullanıcı karar verene kadar o yedeğin üzerine yazılmaz. */
async function maybeBackup() {
  const l = await chrome.storage.local.get({bkDirty: false, bkDirtyT: 0, fresh: false, installT: 0, devId: '', bkAuto: true});
  if (!l.bkDirty || Date.now() - l.bkDirtyT < 15000) return null;
  if (l.bkAuto === false) { await chrome.storage.local.set({bkDirty: false}); return null; }
  if (l.fresh) {
    const meta = await cloudMeta();
    if (meta && meta.dev !== l.devId) return null;
    if (!meta && Date.now() - l.installT < 600000) return null;   /* eşitleme verisi gecikmeli inebilir */
  }
  try { return await cloudBackup(false); }
  catch (e) { await chrome.storage.local.set({bkErr: e && e.message === 'size' ? 'size' : String((e && e.message) || e).slice(0, 160), bkDirty: false}); return null; }
}

/* v1.4.0: bağlantılar ve sürüm geçmişi (yeni sürüm başa eklenir, en fazla 3 gösterilir) */
const LINKS = {site: 'https://segelferd.github.io/ratedeck/', gh: 'https://github.com/segelferd/ratedeck', priv: 'https://segelferd.github.io/ratedeck/privacy/', support: 'https://buymeacoffee.com/segelferd'};
const RELEASES = [['1.6.3', 'rh163'], ['1.6.2', 'rh162'], ['1.6.1', 'rh161']];
