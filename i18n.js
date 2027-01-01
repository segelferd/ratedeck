/* RateDeck – dil ve sayı biçimi katmanı. Popup ve arka plan servisi ortak kullanır. */
const LANGS = {tr: 'Türkçe', en: 'English', de: 'Deutsch', es: 'Español', fr: 'Français'};
const LOCALES = {tr: 'tr-TR', en: 'en-US', de: 'de-DE', es: 'es-ES', fr: 'fr-FR'};

const DICT = {
tr: {
  app: 'RateDeck', connecting: 'Bağlanıyor', waiting: 'Bekleniyor', live: 'Canlı', notFound: 'Bulunamadı', noData: 'Veri yok',
  offline: 'Kopuk', reconnecting: 'Yeniden bağlanıyor', closed: 'Piyasa kapalı', lastData: 'Son veri {t}', krConnecting: 'Kraken bağlanıyor',
  h24: '24 saat', d7: '7 gün', vsY: 'Düne göre', bid: 'Alış', ask: 'Satış', mid: 'Orta kur',
  krUnknown: 'Kraken bu çifti tanımıyor', pairMissing: 'Kaynaklarda bu çift yok',
  tipKraken: 'Kraken WebSocket, işlem bazlı anlık fiyat', tipSq: 'Swissquote alış/satış, 5 sn yenileme', tipCb: 'Coinbase orta kur, dakikalık güncelleme',
  tipClosed: 'Son fiyat: {t}', tipRef: 'Önceki gün referansı: {d}', tipErr: 'Kaynağa ulaşılamadı, yeniden deneniyor', tipBidAsk: 'Alış {b} · Satış {a}',
  settings: 'Ayarlar', back: 'Geri', fullscreen: 'Tam ekranda aç', viewCards: 'Kartlar', viewList: 'Liste',
  tabCrypto: 'Kripto', tabFx: 'Döviz & Metal', tabBoard: 'Panom', tabLook: 'Görünüm',
  phCrypto: 'Coin ara: BTC, ethereum, sol', phFx: 'Birim ara: EUR, yen, altın', quote: 'Karşı birim', quoteHint: 'Yeni eklenen kurlar bu birimle gösterilir',
  all: 'Tümü', add: 'Ekle', added: 'Ekli', same: 'Aynı birim', loadingPairs: 'Kraken çift listesi yükleniyor', pairsFail: 'Kraken çift listesi alınamadı.',
  retry: 'Tekrar dene', noResults: 'Sonuç yok.', firstN: '{total} sonuçtan ilk {n} gösteriliyor, aramayı daralt.', loadingList: 'Birim listesi yükleniyor',
  secMetals: 'Kıymetli metaller', secCur: 'Para birimleri',
  emptyGrid: 'Takip listen boş. Ayarlar bölümünden kripto, döviz veya metal ekleyebilirsin.', emptyBoard: 'Panoda kart yok.',
  boardHint: 'Sürükleyerek sırala. Yıldızlı kalem araç çubuğu rozetinde görünür.', reset: 'Varsayılana dön',
  pin: 'Rozette göster', unpin: 'Rozetten kaldır', remove: 'Kaldır', drag: 'Sürükle ya da ok tuşlarıyla taşı',
  layout: 'Düzen', layoutCardsD: 'Geniş, üç sütunlu kartlar', layoutListD: 'Dar, satır satır izleme listesi',
  theme: 'Tema', themeDark: 'Koyu', themeLight: 'Açık', themeSystem: 'Sistem', language: 'Dil', langAuto: 'Tarayıcı dili',
  spark: 'Mini grafik', sparkD: 'Kriptoda son 24 saat, döviz ve metalde son 7 gün',
  badge: 'Araç çubuğu rozeti', badgeD: 'Seçtiğin fiyat simgenin üstünde görünür, 30 sn\'de bir güncellenir.', badgeOff: 'Kapalı',
  sources: 'Veri kaynakları', srcText: 'Kripto: Kraken. Döviz ve metal: Swissquote (alış/satış), yoksa Coinbase (orta kur). Değişim ve geçmiş: currency-api.',
  version: 'Sürüm {v}', badgeErr: 'Kaynağa ulaşılamadı, yeniden denenecek',
  gold: 'ALTIN', silver: 'GÜMÜŞ', platinum: 'PLATİN', palladium: 'PALADYUM', ounce: 'Ons', gram24: '1 g · 24 ayar', gram: '1 g', wGram: 'gram', wOunce: 'ons', metalWord: 'metal kıymetli'
},
en: {
  app: 'RateDeck', connecting: 'Connecting', waiting: 'Waiting', live: 'Live', notFound: 'Not found', noData: 'No data',
  offline: 'Offline', reconnecting: 'Reconnecting', closed: 'Market closed', lastData: 'Last update {t}', krConnecting: 'Connecting to Kraken',
  h24: '24h', d7: '7d', vsY: 'vs. yesterday', bid: 'Bid', ask: 'Ask', mid: 'Mid rate',
  krUnknown: 'Kraken does not list this pair', pairMissing: 'No source has this pair',
  tipKraken: 'Kraken WebSocket, tick-by-tick price', tipSq: 'Swissquote bid/ask, refreshed every 5 s', tipCb: 'Coinbase mid rate, updated every minute',
  tipClosed: 'Last price: {t}', tipRef: 'Previous-day reference: {d}', tipErr: 'Source unreachable, retrying', tipBidAsk: 'Bid {b} · Ask {a}',
  settings: 'Settings', back: 'Back', fullscreen: 'Open in a tab', viewCards: 'Cards', viewList: 'List',
  tabCrypto: 'Crypto', tabFx: 'FX & Metals', tabBoard: 'My board', tabLook: 'Appearance',
  phCrypto: 'Search coins: BTC, ethereum, sol', phFx: 'Search: EUR, yen, gold', quote: 'Quote currency', quoteHint: 'New rates are shown in this currency',
  all: 'All', add: 'Add', added: 'Added', same: 'Same unit', loadingPairs: 'Loading Kraken pairs', pairsFail: 'Could not load Kraken pairs.',
  retry: 'Retry', noResults: 'No results.', firstN: 'Showing the first {n} of {total} results, narrow your search.', loadingList: 'Loading currencies',
  secMetals: 'Precious metals', secCur: 'Currencies',
  emptyGrid: 'Your watchlist is empty. Add crypto, currencies or metals in Settings.', emptyBoard: 'No items on your board.',
  boardHint: 'Drag to reorder. The starred item is shown on the toolbar badge.', reset: 'Restore defaults',
  pin: 'Show on badge', unpin: 'Remove from badge', remove: 'Remove', drag: 'Drag, or move with the arrow keys',
  layout: 'Layout', layoutCardsD: 'Wide, three-column cards', layoutListD: 'Narrow, row-by-row watchlist',
  theme: 'Theme', themeDark: 'Dark', themeLight: 'Light', themeSystem: 'System', language: 'Language', langAuto: 'Browser language',
  spark: 'Mini chart', sparkD: 'Last 24 hours for crypto, last 7 days for FX and metals',
  badge: 'Toolbar badge', badgeD: 'The chosen price sits on the icon and updates every 30 s.', badgeOff: 'Off',
  sources: 'Data sources', srcText: 'Crypto: Kraken. FX and metals: Swissquote (bid/ask), otherwise Coinbase (mid rate). Change and history: currency-api.',
  version: 'Version {v}', badgeErr: 'Source unreachable, will retry',
  gold: 'GOLD', silver: 'SILVER', platinum: 'PLATINUM', palladium: 'PALLADIUM', ounce: 'Ounce', gram24: '1 g · 24k', gram: '1 g', wGram: 'gram', wOunce: 'oz', metalWord: 'metal precious'
},
de: {
  app: 'RateDeck', connecting: 'Verbinde', waiting: 'Warte', live: 'Live', notFound: 'Nicht gefunden', noData: 'Keine Daten',
  offline: 'Getrennt', reconnecting: 'Verbinde neu', closed: 'Markt geschlossen', lastData: 'Stand {t}', krConnecting: 'Verbinde mit Kraken',
  h24: '24 Std.', d7: '7 Tage', vsY: 'ggü. Vortag', bid: 'Geld', ask: 'Brief', mid: 'Mittelkurs',
  krUnknown: 'Kraken führt dieses Paar nicht', pairMissing: 'Keine Quelle führt dieses Paar',
  tipKraken: 'Kraken WebSocket, Kurs je Handel', tipSq: 'Swissquote Geld/Brief, alle 5 s aktualisiert', tipCb: 'Coinbase Mittelkurs, minütlich aktualisiert',
  tipClosed: 'Letzter Kurs: {t}', tipRef: 'Vortagsreferenz: {d}', tipErr: 'Quelle nicht erreichbar, neuer Versuch läuft', tipBidAsk: 'Geld {b} · Brief {a}',
  settings: 'Einstellungen', back: 'Zurück', fullscreen: 'Im Tab öffnen', viewCards: 'Karten', viewList: 'Liste',
  tabCrypto: 'Krypto', tabFx: 'Devisen & Metalle', tabBoard: 'Meine Liste', tabLook: 'Darstellung',
  phCrypto: 'Coins suchen: BTC, ethereum, sol', phFx: 'Suchen: EUR, Yen, Gold', quote: 'Gegenwährung', quoteHint: 'Neue Kurse werden in dieser Währung angezeigt',
  all: 'Alle', add: 'Hinzufügen', added: 'Hinzugefügt', same: 'Gleiche Einheit', loadingPairs: 'Kraken-Paare werden geladen', pairsFail: 'Kraken-Paare konnten nicht geladen werden.',
  retry: 'Erneut versuchen', noResults: 'Keine Treffer.', firstN: 'Die ersten {n} von {total} Treffern, bitte Suche eingrenzen.', loadingList: 'Währungen werden geladen',
  secMetals: 'Edelmetalle', secCur: 'Währungen',
  emptyGrid: 'Deine Liste ist leer. Füge in den Einstellungen Krypto, Devisen oder Metalle hinzu.', emptyBoard: 'Keine Einträge.',
  boardHint: 'Zum Sortieren ziehen. Der markierte Eintrag erscheint im Symbol-Badge.', reset: 'Standard wiederherstellen',
  pin: 'Im Badge zeigen', unpin: 'Aus dem Badge entfernen', remove: 'Entfernen', drag: 'Ziehen oder mit den Pfeiltasten verschieben',
  layout: 'Layout', layoutCardsD: 'Breite Karten in drei Spalten', layoutListD: 'Schmale Beobachtungsliste',
  theme: 'Design', themeDark: 'Dunkel', themeLight: 'Hell', themeSystem: 'System', language: 'Sprache', langAuto: 'Browsersprache',
  spark: 'Minidiagramm', sparkD: 'Krypto: letzte 24 Stunden, Devisen und Metalle: letzte 7 Tage',
  badge: 'Symbol-Badge', badgeD: 'Der gewählte Kurs steht auf dem Symbol und wird alle 30 s aktualisiert.', badgeOff: 'Aus',
  sources: 'Datenquellen', srcText: 'Krypto: Kraken. Devisen und Metalle: Swissquote (Geld/Brief), sonst Coinbase (Mittelkurs). Veränderung und Verlauf: currency-api.',
  version: 'Version {v}', badgeErr: 'Quelle nicht erreichbar, neuer Versuch folgt',
  gold: 'GOLD', silver: 'SILBER', platinum: 'PLATIN', palladium: 'PALLADIUM', ounce: 'Unze', gram24: '1 g · 24 Karat', gram: '1 g', wGram: 'Gramm', wOunce: 'Unze', metalWord: 'metall edelmetall'
},
es: {
  app: 'RateDeck', connecting: 'Conectando', waiting: 'Esperando', live: 'En vivo', notFound: 'No encontrado', noData: 'Sin datos',
  offline: 'Sin conexión', reconnecting: 'Reconectando', closed: 'Mercado cerrado', lastData: 'Actualizado {t}', krConnecting: 'Conectando con Kraken',
  h24: '24 h', d7: '7 días', vsY: 'vs. ayer', bid: 'Compra', ask: 'Venta', mid: 'Tipo medio',
  krUnknown: 'Kraken no ofrece este par', pairMissing: 'Ninguna fuente ofrece este par',
  tipKraken: 'Kraken WebSocket, precio por operación', tipSq: 'Swissquote compra/venta, cada 5 s', tipCb: 'Tipo medio de Coinbase, cada minuto',
  tipClosed: 'Último precio: {t}', tipRef: 'Referencia del día anterior: {d}', tipErr: 'Fuente no disponible, reintentando', tipBidAsk: 'Compra {b} · Venta {a}',
  settings: 'Ajustes', back: 'Atrás', fullscreen: 'Abrir en una pestaña', viewCards: 'Tarjetas', viewList: 'Lista',
  tabCrypto: 'Cripto', tabFx: 'Divisas y metales', tabBoard: 'Mi panel', tabLook: 'Apariencia',
  phCrypto: 'Buscar: BTC, ethereum, sol', phFx: 'Buscar: EUR, yen, oro', quote: 'Moneda de cotización', quoteHint: 'Las nuevas cotizaciones se muestran en esta moneda',
  all: 'Todas', add: 'Añadir', added: 'Añadido', same: 'Misma unidad', loadingPairs: 'Cargando pares de Kraken', pairsFail: 'No se pudieron cargar los pares de Kraken.',
  retry: 'Reintentar', noResults: 'Sin resultados.', firstN: 'Se muestran {n} de {total} resultados, afina la búsqueda.', loadingList: 'Cargando monedas',
  secMetals: 'Metales preciosos', secCur: 'Monedas',
  emptyGrid: 'Tu lista está vacía. Añade cripto, divisas o metales en Ajustes.', emptyBoard: 'No hay elementos.',
  boardHint: 'Arrastra para ordenar. El elemento con estrella aparece en el icono.', reset: 'Restablecer',
  pin: 'Mostrar en el icono', unpin: 'Quitar del icono', remove: 'Quitar', drag: 'Arrastra o muévelo con las flechas',
  layout: 'Diseño', layoutCardsD: 'Tarjetas anchas en tres columnas', layoutListD: 'Lista estrecha, fila a fila',
  theme: 'Tema', themeDark: 'Oscuro', themeLight: 'Claro', themeSystem: 'Sistema', language: 'Idioma', langAuto: 'Idioma del navegador',
  spark: 'Minigráfico', sparkD: 'Cripto: últimas 24 horas; divisas y metales: últimos 7 días',
  badge: 'Indicador del icono', badgeD: 'El precio elegido aparece sobre el icono y se actualiza cada 30 s.', badgeOff: 'Desactivado',
  sources: 'Fuentes de datos', srcText: 'Cripto: Kraken. Divisas y metales: Swissquote (compra/venta) o, si no, Coinbase (tipo medio). Variación e histórico: currency-api.',
  version: 'Versión {v}', badgeErr: 'Fuente no disponible, se reintentará',
  gold: 'ORO', silver: 'PLATA', platinum: 'PLATINO', palladium: 'PALADIO', ounce: 'Onza', gram24: '1 g · 24 quilates', gram: '1 g', wGram: 'gramo', wOunce: 'onza', metalWord: 'metal precioso'
},
fr: {
  app: 'RateDeck', connecting: 'Connexion', waiting: 'En attente', live: 'En direct', notFound: 'Introuvable', noData: 'Aucune donnée',
  offline: 'Hors ligne', reconnecting: 'Reconnexion', closed: 'Marché fermé', lastData: 'Mis à jour {t}', krConnecting: 'Connexion à Kraken',
  h24: '24 h', d7: '7 j', vsY: 'vs veille', bid: 'Achat', ask: 'Vente', mid: 'Cours moyen',
  krUnknown: 'Kraken ne propose pas cette paire', pairMissing: 'Aucune source ne propose cette paire',
  tipKraken: 'Kraken WebSocket, prix à chaque transaction', tipSq: 'Swissquote achat/vente, toutes les 5 s', tipCb: 'Cours moyen Coinbase, chaque minute',
  tipClosed: 'Dernier prix : {t}', tipRef: 'Référence de la veille : {d}', tipErr: 'Source injoignable, nouvelle tentative', tipBidAsk: 'Achat {b} · Vente {a}',
  settings: 'Réglages', back: 'Retour', fullscreen: 'Ouvrir dans un onglet', viewCards: 'Cartes', viewList: 'Liste',
  tabCrypto: 'Crypto', tabFx: 'Devises et métaux', tabBoard: 'Mon tableau', tabLook: 'Apparence',
  phCrypto: 'Rechercher : BTC, ethereum, sol', phFx: 'Rechercher : EUR, yen, or', quote: 'Devise de cotation', quoteHint: 'Les nouveaux cours sont affichés dans cette devise',
  all: 'Toutes', add: 'Ajouter', added: 'Ajouté', same: 'Même unité', loadingPairs: 'Chargement des paires Kraken', pairsFail: 'Impossible de charger les paires Kraken.',
  retry: 'Réessayer', noResults: 'Aucun résultat.', firstN: '{n} premiers résultats sur {total}, affinez la recherche.', loadingList: 'Chargement des devises',
  secMetals: 'Métaux précieux', secCur: 'Devises',
  emptyGrid: 'Votre liste est vide. Ajoutez des cryptos, devises ou métaux dans Réglages.', emptyBoard: 'Aucun élément.',
  boardHint: 'Glissez pour réordonner. L\'élément étoilé s\'affiche sur l\'icône.', reset: 'Rétablir par défaut',
  pin: 'Afficher sur l\'icône', unpin: 'Retirer de l\'icône', remove: 'Retirer', drag: 'Glissez ou déplacez avec les flèches',
  layout: 'Disposition', layoutCardsD: 'Cartes larges sur trois colonnes', layoutListD: 'Liste étroite, ligne par ligne',
  theme: 'Thème', themeDark: 'Sombre', themeLight: 'Clair', themeSystem: 'Système', language: 'Langue', langAuto: 'Langue du navigateur',
  spark: 'Mini-graphique', sparkD: 'Crypto : 24 dernières heures ; devises et métaux : 7 derniers jours',
  badge: 'Badge de l\'icône', badgeD: 'Le prix choisi s\'affiche sur l\'icône, mis à jour toutes les 30 s.', badgeOff: 'Désactivé',
  sources: 'Sources de données', srcText: 'Crypto : Kraken. Devises et métaux : Swissquote (achat/vente), sinon Coinbase (cours moyen). Variation et historique : currency-api.',
  version: 'Version {v}', badgeErr: 'Source injoignable, nouvelle tentative prévue',
  gold: 'OR', silver: 'ARGENT', platinum: 'PLATINE', palladium: 'PALLADIUM', ounce: 'Once', gram24: '1 g · 24 carats', gram: '1 g', wGram: 'gramme', wOunce: 'once', metalWord: 'métal précieux'
}
};

let LANG = 'tr';
let _nfc = {}, _pf = null, _dn = null;
function resolveLang(pref) {
  if (pref && pref !== 'auto' && DICT[pref]) return pref;
  const n = String((self.navigator && navigator.language) || 'en').slice(0, 2).toLowerCase();
  return DICT[n] ? n : 'en';
}
function setLang(pref) { LANG = resolveLang(pref); _nfc = {}; _pf = null; _dn = null; }
function t(k, v) {
  let s = (DICT[LANG] && DICT[LANG][k]) != null ? DICT[LANG][k] : (DICT.en[k] != null ? DICT.en[k] : k);
  if (v) s = s.replace(/\{(\w+)\}/g, (_, x) => (v[x] != null ? v[x] : ''));
  return s;
}
const locale = () => LOCALES[LANG] || 'en-US';
const _nf = d => _nfc[d] || (_nfc[d] = new Intl.NumberFormat(locale(), {minimumFractionDigits: d, maximumFractionDigits: d}));
const fmt = (v, d) => _nf(d).format(v);
function numParts(v, d) {
  let i = '', f = '', dec = false;
  for (const p of _nf(d).formatToParts(v)) {
    if (p.type === 'decimal') { dec = true; f += p.value; } else if (dec) f += p.value; else i += p.value;
  }
  return [i, f];
}
const decSep = () => (fmt(1.5, 1).includes(',') ? ',' : '.');
function pctText(p) {
  if (!_pf) _pf = new Intl.NumberFormat(locale(), {style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'exceptZero'});
  return _pf.format(p / 100);
}
function curName(code, fallback) {
  try {
    if (!_dn) _dn = new Intl.DisplayNames([locale()], {type: 'currency'});
    const n = _dn.of(code);
    if (n && n !== code) return n.charAt(0).toLocaleUpperCase(locale()) + n.slice(1);
  } catch (e) {}
  return fallback || code;
}
const timeText = d => d.toLocaleTimeString(locale(), {hour: '2-digit', minute: '2-digit', second: '2-digit'});
const dateTimeText = d => d.toLocaleString(locale(), {weekday: 'short', hour: '2-digit', minute: '2-digit'});

/* ---------- v1.2 metinleri ---------- */
Object.assign(DICT.tr, {
  closedShort: 'Kapalı', d7s: '7g', fut: 'vadeli', dailyRate: 'Günlük kur', tipDaily: 'Canlı kaynaklara ulaşılamadı, günlük kur gösteriliyor',
  tipFut: 'Metal fiyatı vadeli kontrattan alındı, spot fiyattan biraz farklı olabilir', tipRest: '{s} üzerinden 5 sn\'de bir (yedek kaynak)',
  openDetail: 'Ayrıntılar', r1d: '1G', r1w: '1H', r1m: '1A', open: 'Açılış', high: 'En yüksek', low: 'En düşük', change: 'Değişim', spread: 'Alış-satış farkı',
  source: 'Fiyat kaynağı', histSrc: 'Grafik kaynağı', noHist: 'Bu aralık için grafik verisi yok', intradayNA: 'Gün içi veri yok, haftalık gösteriliyor', loading: 'Yükleniyor',
  setAlert: 'Alarm kur', convert: 'Çevir', addPin: 'Rozete ekle', pinned: 'Rozette', range24: '24 saat aralığı',
  conv: 'Çevirici', amount: 'Miktar', fromU: 'Şundan', toU: 'Şuna', swap: 'Yer değiştir', rateLine: '1 {a} = {v}', others: 'Diğer birimlerde',
  grpBoard: 'Panodakiler', grpCrypto: 'Kripto', grpFiat: 'Para birimleri', grpMetal: 'Metaller', convNA: 'Bu çeviri için kur bulunamadı',
  tabPort: 'Portföy', pcur: 'Portföy para birimi', qty: 'Miktar', cost: 'Ort. maliyet', value: 'Değer', pnl: 'Kâr/zarar', total: 'Toplam',
  portEmpty: 'Bir kaleme miktar girdiğinde toplam değer burada ve ana ekranın üstünde görünür.', portHint: 'Miktar ve maliyet sadece senin tarayıcında ve Chrome hesabında saklanır.', portTitle: 'Portföy',
  tabAlerts: 'Alarmlar', alItem: 'Kalem', alCond: 'Koşul', alGt: 'Üstüne çıkınca', alLt: 'Altına inince', alPct: 'Değişim ±% aşınca',
  alValue: 'Değer', alRep: 'Her seferinde', alOnce: 'Bir kez', alAdd: 'Alarm ekle', alEmpty: 'Henüz alarm yok.', alActive: 'Aktif', alHit: 'Tetiklendi {t}',
  alOff: 'Kapalı', alWait: 'Fiyat geri dönünce yeniden kurulacak', alGtN: '{v} üzerine çıktı', alLtN: '{v} altına indi', alPctN: 'değişim ±%{v} eşiğini geçti',
  alDesc: 'Alarmlar arka planda 30 sn\'de bir kontrol edilir, koşul gerçekleşince Windows bildirimi gelir.', alInvalid: 'Geçerli bir değer gir', alDel: 'Sil', alToggle: 'Aç/kapat',
  ctxConv: 'RateDeck ile çevir: "%s"',
  tabSrc: 'Kaynaklar', srcDesc: 'Bir kaynak hata verirse otomatik olarak sıradakine geçilir. Hatalı kaynak 15 sn\'den 5 dk\'ya kadar artan sürede beklemeye alınır.',
  testAll: 'Hepsini test et', testing: 'Test ediliyor', stOk: 'Çalışıyor', stErr: 'Hata', stCool: 'Beklemede', stIdle: 'Henüz kullanılmadı', lastOk: 'son başarı {t}',
  roleCrypto: 'Kripto fiyat ve grafik', roleFx: 'Döviz ve metal alış/satış', roleFxHist: 'Döviz, metal ve gün içi grafik', roleFxMid: 'Döviz orta kur', roleDaily: 'Günlük kur, değişim ve geçmiş',
  chainCrypto: 'Kripto sırası', chainFx: 'Döviz ve metal sırası', goBoard: 'Panom\'a git',
  badgeD: 'Panom\'da yıldızladığın kalemler simgenin üstünde görünür. Birden fazla seçersen 30 sn\'de bir sırayla döner.',
  kbd: 'Klavye kısayolu', kbdD: 'Eklenti Alt+Shift+K ile açılır. Kısayolu chrome://extensions/shortcuts sayfasından değiştirebilirsin.'
});
Object.assign(DICT.en, {
  closedShort: 'Closed', d7s: '7d', fut: 'futures', dailyRate: 'Daily rate', tipDaily: 'Live sources unreachable, showing the daily rate',
  tipFut: 'Metal price taken from the futures contract, may differ slightly from spot', tipRest: 'Via {s} every 5 s (fallback source)',
  openDetail: 'Details', r1d: '1D', r1w: '1W', r1m: '1M', open: 'Open', high: 'High', low: 'Low', change: 'Change', spread: 'Bid-ask spread',
  source: 'Price source', histSrc: 'Chart source', noHist: 'No chart data for this range', intradayNA: 'No intraday data, showing the week', loading: 'Loading',
  setAlert: 'Set alert', convert: 'Convert', addPin: 'Add to badge', pinned: 'On badge', range24: '24h range',
  conv: 'Converter', amount: 'Amount', fromU: 'From', toU: 'To', swap: 'Swap', rateLine: '1 {a} = {v}', others: 'In other units',
  grpBoard: 'On your board', grpCrypto: 'Crypto', grpFiat: 'Currencies', grpMetal: 'Metals', convNA: 'No rate found for this conversion',
  tabPort: 'Portfolio', pcur: 'Portfolio currency', qty: 'Quantity', cost: 'Avg. cost', value: 'Value', pnl: 'P/L', total: 'Total',
  portEmpty: 'Enter a quantity for any item and its total value appears here and at the top of the main view.', portHint: 'Quantities and costs stay in your browser and Chrome account only.', portTitle: 'Portfolio',
  tabAlerts: 'Alerts', alItem: 'Item', alCond: 'Condition', alGt: 'Rises above', alLt: 'Falls below', alPct: 'Moves ±%',
  alValue: 'Value', alRep: 'Every time', alOnce: 'Once', alAdd: 'Add alert', alEmpty: 'No alerts yet.', alActive: 'Active', alHit: 'Triggered {t}',
  alOff: 'Off', alWait: 'Re-arms when the price moves back', alGtN: 'rose above {v}', alLtN: 'fell below {v}', alPctN: 'change passed ±{v}%',
  alDesc: 'Alerts are checked in the background every 30 s and send a system notification when triggered.', alInvalid: 'Enter a valid value', alDel: 'Delete', alToggle: 'On/off',
  ctxConv: 'Convert with RateDeck: "%s"',
  tabSrc: 'Sources', srcDesc: 'If a source fails, the next one takes over automatically. A failing source is paused for 15 s up to 5 min.',
  testAll: 'Test all', testing: 'Testing', stOk: 'Working', stErr: 'Error', stCool: 'Paused', stIdle: 'Not used yet', lastOk: 'last success {t}',
  roleCrypto: 'Crypto prices and charts', roleFx: 'FX and metal bid/ask', roleFxHist: 'FX, metals and intraday charts', roleFxMid: 'FX mid rate', roleDaily: 'Daily rate, change and history',
  chainCrypto: 'Crypto order', chainFx: 'FX and metals order', goBoard: 'Go to My board',
  badgeD: 'Items you star in My board appear on the icon. With several starred, they rotate every 30 s.',
  kbd: 'Keyboard shortcut', kbdD: 'Open with Alt+Shift+K. Change it at chrome://extensions/shortcuts.'
});
Object.assign(DICT.de, {
  closedShort: 'Geschlossen', d7s: '7T', fut: 'Future', dailyRate: 'Tageskurs', tipDaily: 'Live-Quellen nicht erreichbar, Tageskurs wird angezeigt',
  tipFut: 'Metallpreis aus dem Terminkontrakt, kann leicht vom Spotpreis abweichen', tipRest: 'Über {s} alle 5 s (Ersatzquelle)',
  openDetail: 'Details', r1d: '1T', r1w: '1W', r1m: '1M', open: 'Eröffnung', high: 'Hoch', low: 'Tief', change: 'Veränderung', spread: 'Geld-Brief-Spanne',
  source: 'Kursquelle', histSrc: 'Diagrammquelle', noHist: 'Keine Diagrammdaten für diesen Zeitraum', intradayNA: 'Keine Intraday-Daten, Wochenansicht', loading: 'Wird geladen',
  setAlert: 'Alarm setzen', convert: 'Umrechnen', addPin: 'Ins Badge', pinned: 'Im Badge', range24: '24-Std.-Spanne',
  conv: 'Umrechner', amount: 'Betrag', fromU: 'Von', toU: 'Nach', swap: 'Tauschen', rateLine: '1 {a} = {v}', others: 'In anderen Einheiten',
  grpBoard: 'In deiner Liste', grpCrypto: 'Krypto', grpFiat: 'Währungen', grpMetal: 'Metalle', convNA: 'Kein Kurs für diese Umrechnung gefunden',
  tabPort: 'Portfolio', pcur: 'Portfoliowährung', qty: 'Menge', cost: 'Ø Kosten', value: 'Wert', pnl: 'G/V', total: 'Gesamt',
  portEmpty: 'Gib bei einem Eintrag eine Menge ein, dann erscheint der Gesamtwert hier und oben in der Hauptansicht.', portHint: 'Mengen und Kosten bleiben nur in deinem Browser und Chrome-Konto.', portTitle: 'Portfolio',
  tabAlerts: 'Alarme', alItem: 'Eintrag', alCond: 'Bedingung', alGt: 'Steigt über', alLt: 'Fällt unter', alPct: 'Bewegt sich ±%',
  alValue: 'Wert', alRep: 'Jedes Mal', alOnce: 'Einmal', alAdd: 'Alarm hinzufügen', alEmpty: 'Noch keine Alarme.', alActive: 'Aktiv', alHit: 'Ausgelöst {t}',
  alOff: 'Aus', alWait: 'Wird scharf, sobald der Kurs zurückgeht', alGtN: 'über {v} gestiegen', alLtN: 'unter {v} gefallen', alPctN: 'Veränderung über ±{v} %',
  alDesc: 'Alarme werden im Hintergrund alle 30 s geprüft und lösen eine Systembenachrichtigung aus.', alInvalid: 'Gültigen Wert eingeben', alDel: 'Löschen', alToggle: 'Ein/aus',
  ctxConv: 'Mit RateDeck umrechnen: „%s“',
  tabSrc: 'Quellen', srcDesc: 'Fällt eine Quelle aus, übernimmt automatisch die nächste. Eine fehlerhafte Quelle pausiert 15 s bis 5 min.',
  testAll: 'Alle testen', testing: 'Wird getestet', stOk: 'Funktioniert', stErr: 'Fehler', stCool: 'Pausiert', stIdle: 'Noch nicht genutzt', lastOk: 'zuletzt erfolgreich {t}',
  roleCrypto: 'Kryptokurse und Diagramme', roleFx: 'Devisen und Metalle Geld/Brief', roleFxHist: 'Devisen, Metalle und Intraday-Diagramme', roleFxMid: 'Devisen-Mittelkurs', roleDaily: 'Tageskurs, Veränderung und Verlauf',
  chainCrypto: 'Reihenfolge Krypto', chainFx: 'Reihenfolge Devisen und Metalle', goBoard: 'Zu meiner Liste',
  badgeD: 'Markierte Einträge aus deiner Liste erscheinen auf dem Symbol, bei mehreren im Wechsel alle 30 s.',
  kbd: 'Tastenkürzel', kbdD: 'Öffnen mit Alt+Umschalt+K. Änderbar unter chrome://extensions/shortcuts.'
});
Object.assign(DICT.es, {
  closedShort: 'Cerrado', d7s: '7d', fut: 'futuros', dailyRate: 'Tipo diario', tipDaily: 'Fuentes en vivo no disponibles, se muestra el tipo diario',
  tipFut: 'Precio del metal tomado del contrato de futuros, puede diferir algo del contado', tipRest: 'Vía {s} cada 5 s (fuente de respaldo)',
  openDetail: 'Detalles', r1d: '1D', r1w: '1S', r1m: '1M', open: 'Apertura', high: 'Máximo', low: 'Mínimo', change: 'Variación', spread: 'Diferencial compra-venta',
  source: 'Fuente del precio', histSrc: 'Fuente del gráfico', noHist: 'Sin datos de gráfico para este periodo', intradayNA: 'Sin datos intradía, se muestra la semana', loading: 'Cargando',
  setAlert: 'Crear alerta', convert: 'Convertir', addPin: 'Añadir al icono', pinned: 'En el icono', range24: 'Rango 24 h',
  conv: 'Conversor', amount: 'Cantidad', fromU: 'De', toU: 'A', swap: 'Intercambiar', rateLine: '1 {a} = {v}', others: 'En otras unidades',
  grpBoard: 'En tu panel', grpCrypto: 'Cripto', grpFiat: 'Monedas', grpMetal: 'Metales', convNA: 'No hay cotización para esta conversión',
  tabPort: 'Cartera', pcur: 'Moneda de la cartera', qty: 'Cantidad', cost: 'Coste medio', value: 'Valor', pnl: 'G/P', total: 'Total',
  portEmpty: 'Introduce una cantidad en cualquier elemento y el valor total aparecerá aquí y arriba en la vista principal.', portHint: 'Cantidades y costes se guardan solo en tu navegador y tu cuenta de Chrome.', portTitle: 'Cartera',
  tabAlerts: 'Alertas', alItem: 'Elemento', alCond: 'Condición', alGt: 'Sube de', alLt: 'Baja de', alPct: 'Varía ±%',
  alValue: 'Valor', alRep: 'Cada vez', alOnce: 'Una vez', alAdd: 'Añadir alerta', alEmpty: 'Aún no hay alertas.', alActive: 'Activa', alHit: 'Disparada {t}',
  alOff: 'Desactivada', alWait: 'Se rearma cuando el precio vuelva', alGtN: 'superó {v}', alLtN: 'bajó de {v}', alPctN: 'la variación superó ±{v} %',
  alDesc: 'Las alertas se comprueban en segundo plano cada 30 s y envían una notificación del sistema.', alInvalid: 'Introduce un valor válido', alDel: 'Eliminar', alToggle: 'Activar/desactivar',
  ctxConv: 'Convertir con RateDeck: «%s»',
  tabSrc: 'Fuentes', srcDesc: 'Si una fuente falla, la siguiente toma el relevo automáticamente. Una fuente con errores se pausa de 15 s a 5 min.',
  testAll: 'Probar todas', testing: 'Probando', stOk: 'Funciona', stErr: 'Error', stCool: 'En pausa', stIdle: 'Aún sin usar', lastOk: 'último éxito {t}',
  roleCrypto: 'Precios y gráficos cripto', roleFx: 'Compra/venta de divisas y metales', roleFxHist: 'Divisas, metales y gráficos intradía', roleFxMid: 'Tipo medio de divisas', roleDaily: 'Tipo diario, variación e histórico',
  chainCrypto: 'Orden cripto', chainFx: 'Orden divisas y metales', goBoard: 'Ir a Mi panel',
  badgeD: 'Los elementos con estrella en Mi panel aparecen sobre el icono; si hay varios, rotan cada 30 s.',
  kbd: 'Atajo de teclado', kbdD: 'Ábrelo con Alt+Mayús+K. Puedes cambiarlo en chrome://extensions/shortcuts.'
});
Object.assign(DICT.fr, {
  closedShort: 'Fermé', d7s: '7j', fut: 'contrat à terme', dailyRate: 'Cours du jour', tipDaily: 'Sources en direct injoignables, cours du jour affiché',
  tipFut: 'Prix du métal issu du contrat à terme, peut légèrement différer du comptant', tipRest: 'Via {s} toutes les 5 s (source de secours)',
  openDetail: 'Détails', r1d: '1J', r1w: '1S', r1m: '1M', open: 'Ouverture', high: 'Plus haut', low: 'Plus bas', change: 'Variation', spread: 'Écart achat-vente',
  source: 'Source du prix', histSrc: 'Source du graphique', noHist: 'Pas de données pour cette période', intradayNA: 'Pas de données intrajournalières, semaine affichée', loading: 'Chargement',
  setAlert: 'Créer une alerte', convert: 'Convertir', addPin: 'Ajouter à l\'icône', pinned: 'Sur l\'icône', range24: 'Fourchette 24 h',
  conv: 'Convertisseur', amount: 'Montant', fromU: 'De', toU: 'Vers', swap: 'Inverser', rateLine: '1 {a} = {v}', others: 'Dans d\'autres unités',
  grpBoard: 'Dans votre tableau', grpCrypto: 'Crypto', grpFiat: 'Devises', grpMetal: 'Métaux', convNA: 'Aucun cours pour cette conversion',
  tabPort: 'Portefeuille', pcur: 'Devise du portefeuille', qty: 'Quantité', cost: 'Coût moyen', value: 'Valeur', pnl: '+/- value', total: 'Total',
  portEmpty: 'Saisissez une quantité pour un élément et la valeur totale s\'affiche ici et en haut de la vue principale.', portHint: 'Quantités et coûts restent dans votre navigateur et votre compte Chrome.', portTitle: 'Portefeuille',
  tabAlerts: 'Alertes', alItem: 'Élément', alCond: 'Condition', alGt: 'Dépasse', alLt: 'Passe sous', alPct: 'Varie de ±%',
  alValue: 'Valeur', alRep: 'À chaque fois', alOnce: 'Une fois', alAdd: 'Ajouter l\'alerte', alEmpty: 'Aucune alerte.', alActive: 'Active', alHit: 'Déclenchée {t}',
  alOff: 'Désactivée', alWait: 'Se réarme quand le prix revient', alGtN: 'a dépassé {v}', alLtN: 'est passé sous {v}', alPctN: 'la variation a dépassé ±{v} %',
  alDesc: 'Les alertes sont vérifiées en arrière-plan toutes les 30 s et envoient une notification système.', alInvalid: 'Saisissez une valeur valide', alDel: 'Supprimer', alToggle: 'Activer/désactiver',
  ctxConv: 'Convertir avec RateDeck : « %s »',
  tabSrc: 'Sources', srcDesc: 'Si une source échoue, la suivante prend le relais automatiquement. Une source en erreur est suspendue de 15 s à 5 min.',
  testAll: 'Tout tester', testing: 'Test en cours', stOk: 'Fonctionne', stErr: 'Erreur', stCool: 'En pause', stIdle: 'Pas encore utilisée', lastOk: 'dernier succès {t}',
  roleCrypto: 'Prix et graphiques crypto', roleFx: 'Achat/vente devises et métaux', roleFxHist: 'Devises, métaux et graphiques intrajournaliers', roleFxMid: 'Cours moyen des devises', roleDaily: 'Cours du jour, variation et historique',
  chainCrypto: 'Ordre crypto', chainFx: 'Ordre devises et métaux', goBoard: 'Aller à Mon tableau',
  badgeD: 'Les éléments étoilés dans Mon tableau s\'affichent sur l\'icône ; s\'il y en a plusieurs, ils alternent toutes les 30 s.',
  kbd: 'Raccourci clavier', kbdD: 'Ouvrir avec Alt+Maj+K. Modifiable sur chrome://extensions/shortcuts.'
});

/* ---------- v1.3 metinleri ---------- */
Object.assign(DICT.tr, {
  movers: 'Hareketliler', gainers: 'En çok yükselenler', losers: 'En çok düşenler', basisToday: 'bugün (UTC açılışına göre)', moversSrc: 'Kaynak: {s} · 24 saatte 5 milyon $ üzeri hacim', loadingMovers: 'Hareketliler yükleniyor', moversFail: 'Hareketliler alınamadı.',
  sort: 'Sıralama', sortManual: 'Benim sıram', sortDesc: 'Değişim ↓', sortAsc: 'Değişim ↑', sortName: 'Ada göre', sortHint: 'Sürükle-bırak, pano sırasını yalnızca "Benim sıram" seçiliyken belirler.',
  csvPort: 'Portföy (CSV)', csvAlerts: 'Alarm geçmişi (CSV)', csvChart: 'Grafik verisi (CSV)', colTime: 'Zaman', colItem: 'Kalem', colCond: 'Koşul', colTarget: 'Hedef', colPrice: 'Fiyat', colChange: 'Değişim %', colCur: 'Para birimi', csvEmpty: 'Dışa aktarılacak kayıt yok.',
  rateMode: 'Kur türü', rmMarket: 'Piyasa', rmFee: 'Komisyonlu', rmManual: 'Elle', feePct: 'Komisyon (%)', manualRate: '1 {a} = ? {b}', marketRate: 'Piyasa kuru: {v}', withFee: 'Komisyonlu',
  bubbleT: 'Sayfa içi çeviri', bubbleD: 'Sayfada seçili tutarı sağ tıkla ya da Alt+Shift+C ile çevirince gösterilecek birimler.', target1: 'Hedef 1', target2: 'Hedef 2',
  openConv: 'Çeviricide aç', close: 'Kapat', assumed: 'Para birimi bulunamadı, {c} varsayıldı',
  hnotif: 'Kesinti bildirimi', hnotifD: 'Bir veri türünün bütün canlı kaynakları 10 dakikadan uzun süre yanıt vermezse bildirim gelir; düzelince yine haber verilir.',
  outTitle: '{g} kaynaklarına ulaşılamıyor', outMsg: '10 dakikadır hiçbir canlı kaynak yanıt vermiyor; son bilinen fiyatlar gösteriliyor.', recTitle: '{g} kaynakları yeniden çalışıyor',
  grpLiveFx: 'Döviz ve metal', grpKc: 'Kapalıçarşı',
  trPack: 'Türkiye paketi (Kapalıçarşı)', trPackD: 'Açılınca Kapalıçarşı döviz ve altın fiyatları eklenebilir: gram, has, çeyrek, yarım, tam, ata, gremse, beşli, 22/14 ayar, gümüş. Kaynaklar: Harem Altın, canlidoviz, doviz.com. Kapalıyken bu adreslere hiç bağlanılmaz.',
  trPackPerm: 'İzin verilmedi, paket açılmadı.', trPackOff: 'Paket kapatıldı; Kapalıçarşı kartları panodan kaldırıldı.', secKcGold: 'Kapalıçarşı altın', secKcFx: 'Kapalıçarşı döviz',
  calcRate: 'Hesaplanan', tipCalc: 'Kapalıçarşı kaynaklarında bu kalem bulunamadı; Kapalıçarşı gram altın fiyatı × standart has içerikten hesaplandı', tipKc: 'Kapalıçarşı fiyatı · {s}', proxyHist: 'spot fiyattan ölçeklenmiş grafik',
  roleKc: 'Kapalıçarşı döviz ve altın', chainKc: 'Kapalıçarşı sırası', incog: 'Gizli pencere', incogD: 'Gizli pencerede kullanmak için: chrome://extensions > RateDeck > Ayrıntılar > "Gizli modda izin ver".'
});
Object.assign(DICT.en, {
  movers: 'Movers', gainers: 'Top gainers', losers: 'Top losers', basisToday: 'today (vs. UTC open)', moversSrc: 'Source: {s} · 24h volume above $5M', loadingMovers: 'Loading movers', moversFail: 'Could not load movers.',
  sort: 'Sort', sortManual: 'My order', sortDesc: 'Change ↓', sortAsc: 'Change ↑', sortName: 'By name', sortHint: 'Dragging sets the board order only while "My order" is selected.',
  csvPort: 'Portfolio (CSV)', csvAlerts: 'Alert history (CSV)', csvChart: 'Chart data (CSV)', colTime: 'Time', colItem: 'Item', colCond: 'Condition', colTarget: 'Target', colPrice: 'Price', colChange: 'Change %', colCur: 'Currency', csvEmpty: 'Nothing to export.',
  rateMode: 'Rate type', rmMarket: 'Market', rmFee: 'With fee', rmManual: 'Manual', feePct: 'Fee (%)', manualRate: '1 {a} = ? {b}', marketRate: 'Market rate: {v}', withFee: 'With fee',
  bubbleT: 'On-page conversion', bubbleD: 'Units shown when you convert a selected amount with right-click or Alt+Shift+C.', target1: 'Target 1', target2: 'Target 2',
  openConv: 'Open in converter', close: 'Close', assumed: 'No currency found, assumed {c}',
  hnotif: 'Outage alert', hnotifD: 'Get a notification when every live source for a data type has been down for over 10 minutes, and again when it recovers.',
  outTitle: '{g} sources unreachable', outMsg: 'No live source has answered for 10 minutes; showing the last known prices.', recTitle: '{g} sources are back',
  grpLiveFx: 'FX and metals', grpKc: 'Grand Bazaar',
  trPack: 'Turkey pack (Grand Bazaar)', trPackD: 'Adds Istanbul Grand Bazaar (Kapalıçarşı) FX and gold prices: gram, fine, quarter, half, full, Ata, Gremse, five-coin, 22k/14k, silver. Sources: Harem Altın, canlidoviz, doviz.com. While off, these sites are never contacted.',
  trPackPerm: 'Permission not granted, pack not enabled.', trPackOff: 'Pack disabled; Grand Bazaar cards were removed from your board.', secKcGold: 'Grand Bazaar gold', secKcFx: 'Grand Bazaar FX',
  calcRate: 'Calculated', tipCalc: 'Not offered by the Grand Bazaar sources; calculated from the Grand Bazaar gram gold price × standard fine-gold content', tipKc: 'Grand Bazaar price · {s}', proxyHist: 'chart scaled from the spot price',
  roleKc: 'Grand Bazaar FX and gold', chainKc: 'Grand Bazaar order', incog: 'Incognito', incogD: 'To use it in incognito windows: chrome://extensions > RateDeck > Details > "Allow in Incognito".'
});
Object.assign(DICT.de, {
  movers: 'Bewegungen', gainers: 'Größte Gewinner', losers: 'Größte Verlierer', basisToday: 'heute (ggü. UTC-Eröffnung)', moversSrc: 'Quelle: {s} · 24-Std.-Volumen über 5 Mio. $', loadingMovers: 'Bewegungen werden geladen', moversFail: 'Bewegungen konnten nicht geladen werden.',
  sort: 'Sortierung', sortManual: 'Meine Reihenfolge', sortDesc: 'Veränderung ↓', sortAsc: 'Veränderung ↑', sortName: 'Nach Name', sortHint: 'Ziehen bestimmt die Reihenfolge nur bei „Meine Reihenfolge“.',
  csvPort: 'Portfolio (CSV)', csvAlerts: 'Alarmverlauf (CSV)', csvChart: 'Diagrammdaten (CSV)', colTime: 'Zeit', colItem: 'Eintrag', colCond: 'Bedingung', colTarget: 'Ziel', colPrice: 'Kurs', colChange: 'Veränderung %', colCur: 'Währung', csvEmpty: 'Nichts zu exportieren.',
  rateMode: 'Kursart', rmMarket: 'Markt', rmFee: 'Mit Gebühr', rmManual: 'Manuell', feePct: 'Gebühr (%)', manualRate: '1 {a} = ? {b}', marketRate: 'Marktkurs: {v}', withFee: 'Mit Gebühr',
  bubbleT: 'Umrechnung auf der Seite', bubbleD: 'Einheiten, die beim Umrechnen eines markierten Betrags (Rechtsklick oder Alt+Umschalt+C) angezeigt werden.', target1: 'Ziel 1', target2: 'Ziel 2',
  openConv: 'Im Umrechner öffnen', close: 'Schließen', assumed: 'Keine Währung erkannt, {c} angenommen',
  hnotif: 'Ausfallmeldung', hnotifD: 'Benachrichtigung, wenn alle Live-Quellen eines Datentyps länger als 10 Minuten ausfallen, und erneut, wenn sie wieder laufen.',
  outTitle: '{g}-Quellen nicht erreichbar', outMsg: 'Seit 10 Minuten antwortet keine Live-Quelle; zuletzt bekannte Kurse werden angezeigt.', recTitle: '{g}-Quellen laufen wieder',
  grpLiveFx: 'Devisen und Metalle', grpKc: 'Großer Basar',
  trPack: 'Türkei-Paket (Großer Basar)', trPackD: 'Fügt Devisen- und Goldkurse des Großen Basars in Istanbul (Kapalıçarşı) hinzu: Gramm, Feingold, Viertel, Halb, Ganz, Ata, Gremse, Fünfer, 22/14 Karat, Silber. Quellen: Harem Altın, canlidoviz, doviz.com. Ausgeschaltet werden diese Seiten nie kontaktiert.',
  trPackPerm: 'Keine Berechtigung, Paket nicht aktiviert.', trPackOff: 'Paket deaktiviert; Karten des Großen Basars wurden entfernt.', secKcGold: 'Gold Großer Basar', secKcFx: 'Devisen Großer Basar',
  calcRate: 'Berechnet', tipCalc: 'Von den Basar-Quellen nicht angeboten; berechnet aus dem Basar-Grammpreis × Standard-Feingoldgehalt', tipKc: 'Basarkurs · {s}', proxyHist: 'Diagramm aus dem Spotkurs skaliert',
  roleKc: 'Basar-Devisen und -Gold', chainKc: 'Reihenfolge Großer Basar', incog: 'Inkognito', incogD: 'Für Inkognito-Fenster: chrome://extensions > RateDeck > Details > „Im Inkognitomodus zulassen“.'
});
Object.assign(DICT.es, {
  movers: 'Movimientos', gainers: 'Mayores subidas', losers: 'Mayores bajadas', basisToday: 'hoy (vs. apertura UTC)', moversSrc: 'Fuente: {s} · volumen 24 h superior a 5 M$', loadingMovers: 'Cargando movimientos', moversFail: 'No se pudieron cargar los movimientos.',
  sort: 'Orden', sortManual: 'Mi orden', sortDesc: 'Variación ↓', sortAsc: 'Variación ↑', sortName: 'Por nombre', sortHint: 'Arrastrar fija el orden solo con «Mi orden» seleccionado.',
  csvPort: 'Cartera (CSV)', csvAlerts: 'Historial de alertas (CSV)', csvChart: 'Datos del gráfico (CSV)', colTime: 'Hora', colItem: 'Elemento', colCond: 'Condición', colTarget: 'Objetivo', colPrice: 'Precio', colChange: 'Variación %', colCur: 'Moneda', csvEmpty: 'No hay nada que exportar.',
  rateMode: 'Tipo de cambio', rmMarket: 'Mercado', rmFee: 'Con comisión', rmManual: 'Manual', feePct: 'Comisión (%)', manualRate: '1 {a} = ? {b}', marketRate: 'Tipo de mercado: {v}', withFee: 'Con comisión',
  bubbleT: 'Conversión en la página', bubbleD: 'Unidades que se muestran al convertir un importe seleccionado con clic derecho o Alt+Mayús+C.', target1: 'Destino 1', target2: 'Destino 2',
  openConv: 'Abrir en el conversor', close: 'Cerrar', assumed: 'Moneda no detectada, se asume {c}',
  hnotif: 'Aviso de caída', hnotifD: 'Recibe un aviso si todas las fuentes en vivo de un tipo de dato fallan más de 10 minutos, y otro cuando se recuperen.',
  outTitle: 'Fuentes de {g} no disponibles', outMsg: 'Ninguna fuente en vivo responde desde hace 10 minutos; se muestran los últimos precios.', recTitle: 'Las fuentes de {g} vuelven a funcionar',
  grpLiveFx: 'divisas y metales', grpKc: 'Gran Bazar',
  trPack: 'Paquete Turquía (Gran Bazar)', trPackD: 'Añade precios de divisas y oro del Gran Bazar de Estambul (Kapalıçarşı): gramo, oro fino, cuarto, medio, entero, Ata, Gremse, quíntuple, 22/14 quilates, plata. Fuentes: Harem Altın, canlidoviz, doviz.com. Desactivado, nunca se contactan estos sitios.',
  trPackPerm: 'Permiso denegado, paquete no activado.', trPackOff: 'Paquete desactivado; se quitaron las tarjetas del Gran Bazar.', secKcGold: 'Oro del Gran Bazar', secKcFx: 'Divisas del Gran Bazar',
  calcRate: 'Calculado', tipCalc: 'No disponible en las fuentes del Gran Bazar; calculado con el precio del gramo × contenido estándar de oro fino', tipKc: 'Precio del Gran Bazar · {s}', proxyHist: 'gráfico escalado desde el precio al contado',
  roleKc: 'Divisas y oro del Gran Bazar', chainKc: 'Orden Gran Bazar', incog: 'Incógnito', incogD: 'Para usarlo en incógnito: chrome://extensions > RateDeck > Detalles > «Permitir en incógnito».'
});
Object.assign(DICT.fr, {
  movers: 'Mouvements', gainers: 'Plus fortes hausses', losers: 'Plus fortes baisses', basisToday: 'aujourd\'hui (vs ouverture UTC)', moversSrc: 'Source : {s} · volume 24 h supérieur à 5 M$', loadingMovers: 'Chargement des mouvements', moversFail: 'Impossible de charger les mouvements.',
  sort: 'Tri', sortManual: 'Mon ordre', sortDesc: 'Variation ↓', sortAsc: 'Variation ↑', sortName: 'Par nom', sortHint: 'Le glisser-déposer ne fixe l\'ordre que si « Mon ordre » est choisi.',
  csvPort: 'Portefeuille (CSV)', csvAlerts: 'Historique des alertes (CSV)', csvChart: 'Données du graphique (CSV)', colTime: 'Heure', colItem: 'Élément', colCond: 'Condition', colTarget: 'Cible', colPrice: 'Prix', colChange: 'Variation %', colCur: 'Devise', csvEmpty: 'Rien à exporter.',
  rateMode: 'Type de cours', rmMarket: 'Marché', rmFee: 'Avec frais', rmManual: 'Manuel', feePct: 'Frais (%)', manualRate: '1 {a} = ? {b}', marketRate: 'Cours du marché : {v}', withFee: 'Avec frais',
  bubbleT: 'Conversion sur la page', bubbleD: 'Unités affichées quand vous convertissez un montant sélectionné (clic droit ou Alt+Maj+C).', target1: 'Cible 1', target2: 'Cible 2',
  openConv: 'Ouvrir dans le convertisseur', close: 'Fermer', assumed: 'Devise non détectée, {c} supposé',
  hnotif: 'Alerte de panne', hnotifD: 'Notification si toutes les sources en direct d\'un type de données sont en panne plus de 10 minutes, puis à leur rétablissement.',
  outTitle: 'Sources {g} injoignables', outMsg: 'Aucune source en direct ne répond depuis 10 minutes ; derniers prix connus affichés.', recTitle: 'Les sources {g} fonctionnent de nouveau',
  grpLiveFx: 'devises et métaux', grpKc: 'Grand Bazar',
  trPack: 'Pack Turquie (Grand Bazar)', trPackD: 'Ajoute les cours devises et or du Grand Bazar d\'Istanbul (Kapalıçarşı) : gramme, or fin, quart, demi, entier, Ata, Gremse, quintuple, 22/14 carats, argent. Sources : Harem Altın, canlidoviz, doviz.com. Désactivé, ces sites ne sont jamais contactés.',
  trPackPerm: 'Autorisation refusée, pack non activé.', trPackOff: 'Pack désactivé ; les cartes du Grand Bazar ont été retirées.', secKcGold: 'Or du Grand Bazar', secKcFx: 'Devises du Grand Bazar',
  calcRate: 'Calculé', tipCalc: 'Absent des sources du Grand Bazar ; calculé avec le prix du gramme × teneur standard en or fin', tipKc: 'Cours du Grand Bazar · {s}', proxyHist: 'graphique mis à l\'échelle depuis le cours au comptant',
  roleKc: 'Devises et or du Grand Bazar', chainKc: 'Ordre Grand Bazar', incog: 'Navigation privée', incogD: 'Pour l\'utiliser en navigation privée : chrome://extensions > RateDeck > Détails > « Autoriser en navigation privée ».'
});

/* v1.3.1: yedekleme */
Object.assign(DICT.tr, {
 "tabBackup": "Yedek",
 "bkCloud": "Google hesabına yedek",
 "bkCloudD": "Ayarların, takip listen, alarmların ve portföyün Chrome eşitlemesi üzerinden Google hesabına yedeklenir. Aynı hesapla açılan başka bir Chrome’da geri yükleyebilirsin.",
 "bkSyncNote": "Bunun için Chrome’da Google hesabınla oturum açık ve Senkronizasyon ayarlarında “Uzantılar” açık olmalı. Kapalıysa yedek yalnızca bu bilgisayarda kalır.",
 "bkAuto": "Otomatik yedekle",
 "bkAutoD": "Bir ayar değiştikten yaklaşık 30 saniye sonra yedek alınır.",
 "bkNow": "Şimdi yedekle",
 "bkSaving": "Yedekleniyor",
 "bkLast": "Bu cihazdan son yedek: {t}",
 "bkNever": "Bu cihazdan henüz yedek alınmadı.",
 "bkInfo": "Hesaptaki yedek",
 "bkNone": "Hesapta yedek yok. Eşitleme yeni açıldıysa verinin gelmesi birkaç dakika sürebilir.",
 "bkThis": "bu cihaz",
 "bkOther": "başka bir cihaz",
 "bkRestore": "Geri yükle",
 "bkConfirm": "Mevcut ayarların, takip listen, alarmların ve portföyün yedektekiyle değiştirilecek. Onaylıyor musun?",
 "bkYes": "Evet, geri yükle",
 "bkCancel": "Vazgeç",
 "bkDone": "Ayarlar geri yüklendi.",
 "bkTrNote": "Türkiye paketi tarayıcı izni gerektirdiği için kapalı geldi; Görünüm sekmesinden açabilirsin.",
 "bkErr": "Yedeklenemedi: {e}",
 "bkErrSize": "Ayarlar Google eşitleme sınırını aşıyor; dosya yedeğini kullan.",
 "bkReadErr": "Yedek okunamadı.",
 "bkFile": "Dosya yedeği",
 "bkFileD": "Ayarları JSON dosyası olarak indir ya da daha önce indirdiğin dosyayı yükle. Google hesabı gerektirmez.",
 "bkExport": "Dosya indir",
 "bkImport": "Dosya yükle",
 "bkBad": "Dosya okunamadı ya da bir RateDeck yedeği değil.",
 "bkSummary": "{i} birim, {a} alarm, {h} portföy kaydı.",
 "bkFrom": "Yedek tarihi: {d}",
 "bkOffer": "Google hesabında {d} tarihli bir RateDeck yedeği bulundu. Geri yüklensin mi?",
 "bkDismiss": "Yeni başla"
});
Object.assign(DICT.en, {
 "tabBackup": "Backup",
 "bkCloud": "Google account backup",
 "bkCloudD": "Your settings, watchlist, alerts and portfolio are backed up to your Google account through Chrome sync. You can restore them in any Chrome signed in to the same account.",
 "bkSyncNote": "This needs Chrome to be signed in to your Google account with “Extensions” turned on in Sync settings. Otherwise the backup stays on this computer only.",
 "bkAuto": "Automatic backup",
 "bkAutoD": "A backup is taken about 30 seconds after a setting changes.",
 "bkNow": "Back up now",
 "bkSaving": "Backing up",
 "bkLast": "Last backup from this device: {t}",
 "bkNever": "No backup from this device yet.",
 "bkInfo": "Backup in your account",
 "bkNone": "No backup in your account. If sync was just turned on, it can take a few minutes to arrive.",
 "bkThis": "this device",
 "bkOther": "another device",
 "bkRestore": "Restore",
 "bkConfirm": "Your current settings, watchlist, alerts and portfolio will be replaced with the backup. Continue?",
 "bkYes": "Yes, restore",
 "bkCancel": "Cancel",
 "bkDone": "Settings restored.",
 "bkTrNote": "The Turkey pack needs a browser permission, so it was left off; you can turn it on in the Appearance tab.",
 "bkErr": "Backup failed: {e}",
 "bkErrSize": "Your settings exceed the Google sync limit; use a file backup instead.",
 "bkReadErr": "Could not read the backup.",
 "bkFile": "File backup",
 "bkFileD": "Download your settings as a JSON file, or load a file you downloaded earlier. No Google account needed.",
 "bkExport": "Download file",
 "bkImport": "Load file",
 "bkBad": "The file could not be read or is not a RateDeck backup.",
 "bkSummary": "{i} items, {a} alerts, {h} portfolio entries.",
 "bkFrom": "Backup date: {d}",
 "bkOffer": "A RateDeck backup from {d} was found in your Google account. Restore it?",
 "bkDismiss": "Start fresh"
});
Object.assign(DICT.de, {
 "tabBackup": "Sicherung",
 "bkCloud": "Sicherung im Google-Konto",
 "bkCloudD": "Einstellungen, Beobachtungsliste, Alarme und Portfolio werden über die Chrome-Synchronisierung in deinem Google-Konto gesichert. In jedem Chrome mit demselben Konto kannst du sie wiederherstellen.",
 "bkSyncNote": "Dafür muss Chrome mit deinem Google-Konto angemeldet sein und in den Synchronisierungseinstellungen „Erweiterungen“ aktiv sein. Sonst bleibt die Sicherung nur auf diesem Computer.",
 "bkAuto": "Automatisch sichern",
 "bkAutoD": "Etwa 30 Sekunden nach einer Änderung wird gesichert.",
 "bkNow": "Jetzt sichern",
 "bkSaving": "Wird gesichert",
 "bkLast": "Letzte Sicherung von diesem Gerät: {t}",
 "bkNever": "Von diesem Gerät gibt es noch keine Sicherung.",
 "bkInfo": "Sicherung im Konto",
 "bkNone": "Keine Sicherung im Konto. Wurde die Synchronisierung gerade aktiviert, kann es einige Minuten dauern.",
 "bkThis": "dieses Gerät",
 "bkOther": "ein anderes Gerät",
 "bkRestore": "Wiederherstellen",
 "bkConfirm": "Deine aktuellen Einstellungen, Liste, Alarme und dein Portfolio werden durch die Sicherung ersetzt. Fortfahren?",
 "bkYes": "Ja, wiederherstellen",
 "bkCancel": "Abbrechen",
 "bkDone": "Einstellungen wiederhergestellt.",
 "bkTrNote": "Das Türkei-Paket benötigt eine Browser-Berechtigung und blieb deshalb aus; du kannst es im Tab Darstellung aktivieren.",
 "bkErr": "Sicherung fehlgeschlagen: {e}",
 "bkErrSize": "Die Einstellungen überschreiten das Google-Sync-Limit; nutze die Dateisicherung.",
 "bkReadErr": "Sicherung konnte nicht gelesen werden.",
 "bkFile": "Dateisicherung",
 "bkFileD": "Lade die Einstellungen als JSON-Datei herunter oder lade eine früher gespeicherte Datei. Kein Google-Konto nötig.",
 "bkExport": "Datei herunterladen",
 "bkImport": "Datei laden",
 "bkBad": "Die Datei ist nicht lesbar oder keine RateDeck-Sicherung.",
 "bkSummary": "{i} Einträge, {a} Alarme, {h} Portfolio-Positionen.",
 "bkFrom": "Sicherungsdatum: {d}",
 "bkOffer": "In deinem Google-Konto wurde eine RateDeck-Sicherung vom {d} gefunden. Wiederherstellen?",
 "bkDismiss": "Neu beginnen"
});
Object.assign(DICT.es, {
 "tabBackup": "Copia",
 "bkCloud": "Copia en la cuenta de Google",
 "bkCloudD": "Tus ajustes, lista, alertas y cartera se guardan en tu cuenta de Google mediante la sincronización de Chrome. Puedes restaurarlos en cualquier Chrome con la misma cuenta.",
 "bkSyncNote": "Para ello Chrome debe tener la sesión de Google iniciada y “Extensiones” activado en la sincronización. Si no, la copia solo queda en este ordenador.",
 "bkAuto": "Copia automática",
 "bkAutoD": "Se hace una copia unos 30 segundos después de cambiar un ajuste.",
 "bkNow": "Copiar ahora",
 "bkSaving": "Guardando copia",
 "bkLast": "Última copia desde este dispositivo: {t}",
 "bkNever": "Aún no hay copia desde este dispositivo.",
 "bkInfo": "Copia en tu cuenta",
 "bkNone": "No hay copia en tu cuenta. Si acabas de activar la sincronización, puede tardar unos minutos.",
 "bkThis": "este dispositivo",
 "bkOther": "otro dispositivo",
 "bkRestore": "Restaurar",
 "bkConfirm": "Tus ajustes, lista, alertas y cartera actuales se sustituirán por la copia. ¿Continuar?",
 "bkYes": "Sí, restaurar",
 "bkCancel": "Cancelar",
 "bkDone": "Ajustes restaurados.",
 "bkTrNote": "El paquete Turquía necesita un permiso del navegador y quedó desactivado; puedes activarlo en la pestaña Apariencia.",
 "bkErr": "No se pudo guardar la copia: {e}",
 "bkErrSize": "Los ajustes superan el límite de sincronización de Google; usa la copia en archivo.",
 "bkReadErr": "No se pudo leer la copia.",
 "bkFile": "Copia en archivo",
 "bkFileD": "Descarga tus ajustes como archivo JSON o carga uno descargado antes. No requiere cuenta de Google.",
 "bkExport": "Descargar archivo",
 "bkImport": "Cargar archivo",
 "bkBad": "No se pudo leer el archivo o no es una copia de RateDeck.",
 "bkSummary": "{i} elementos, {a} alertas, {h} posiciones de cartera.",
 "bkFrom": "Fecha de la copia: {d}",
 "bkOffer": "Se encontró en tu cuenta de Google una copia de RateDeck del {d}. ¿Restaurarla?",
 "bkDismiss": "Empezar de cero"
});
Object.assign(DICT.fr, {
 "tabBackup": "Sauvegarde",
 "bkCloud": "Sauvegarde dans le compte Google",
 "bkCloudD": "Vos réglages, liste, alertes et portefeuille sont sauvegardés dans votre compte Google via la synchronisation Chrome. Vous pouvez les restaurer dans tout Chrome connecté au même compte.",
 "bkSyncNote": "Chrome doit être connecté à votre compte Google avec « Extensions » activé dans la synchronisation. Sinon, la sauvegarde reste sur cet ordinateur.",
 "bkAuto": "Sauvegarde automatique",
 "bkAutoD": "Une sauvegarde est faite environ 30 secondes après un changement.",
 "bkNow": "Sauvegarder maintenant",
 "bkSaving": "Sauvegarde en cours",
 "bkLast": "Dernière sauvegarde depuis cet appareil : {t}",
 "bkNever": "Aucune sauvegarde depuis cet appareil.",
 "bkInfo": "Sauvegarde du compte",
 "bkNone": "Aucune sauvegarde dans le compte. Si la synchronisation vient d’être activée, cela peut prendre quelques minutes.",
 "bkThis": "cet appareil",
 "bkOther": "un autre appareil",
 "bkRestore": "Restaurer",
 "bkConfirm": "Vos réglages, liste, alertes et portefeuille actuels seront remplacés par la sauvegarde. Continuer ?",
 "bkYes": "Oui, restaurer",
 "bkCancel": "Annuler",
 "bkDone": "Réglages restaurés.",
 "bkTrNote": "Le pack Turquie nécessite une autorisation du navigateur et est resté désactivé ; activez-le dans l’onglet Apparence.",
 "bkErr": "Échec de la sauvegarde : {e}",
 "bkErrSize": "Les réglages dépassent la limite de synchronisation Google ; utilisez la sauvegarde fichier.",
 "bkReadErr": "Impossible de lire la sauvegarde.",
 "bkFile": "Sauvegarde fichier",
 "bkFileD": "Téléchargez vos réglages en fichier JSON ou chargez un fichier téléchargé auparavant. Aucun compte Google requis.",
 "bkExport": "Télécharger le fichier",
 "bkImport": "Charger un fichier",
 "bkBad": "Fichier illisible ou qui n’est pas une sauvegarde RateDeck.",
 "bkSummary": "{i} éléments, {a} alertes, {h} positions de portefeuille.",
 "bkFrom": "Date de sauvegarde : {d}",
 "bkOffer": "Une sauvegarde RateDeck du {d} a été trouvée dans votre compte Google. La restaurer ?",
 "bkDismiss": "Repartir de zéro"
});

/* v1.4.0: hakkında ve yenilikler */
Object.assign(DICT.tr, {
 "abAbout": "Hakkında",
 "abNew": "Yenilikler",
 "lnSite": "Web sitesi",
 "lnGh": "GitHub",
 "lnPriv": "Gizlilik",
 "lnSupport": "Destek ol",
 "wnMore": "Ayrıntılar",
 "wnClose": "Kapat",
 "rh140": "Yeni ad ve simge: RateDeck. Hakkında bölümü: sürüm, yenilikler, web sitesi, GitHub ve gizlilik bağlantıları.",
 "rh131": "Ayarlar bu bilgisayarda tutulur ve Google hesabına otomatik yedeklenir; yeni bilgisayarda geri yükleme ve JSON dosyasıyla yedek.",
 "rh130": "Her sayfada çevirme (Alt+Shift+C), komisyonlu ya da elle kur, pano sıralaması, kripto hareketlileri ve isteğe bağlı Kapalıçarşı (Türkiye) paketi.",
 "wnBanner": "RateDeck {v}: yeni ad ve simge, yenilikleri ve bağlantıları gösteren Hakkında bölümü."
});
Object.assign(DICT.en, {
 "abAbout": "About",
 "abNew": "What's new",
 "lnSite": "Website",
 "lnGh": "GitHub",
 "lnPriv": "Privacy",
 "lnSupport": "Support",
 "wnMore": "Details",
 "wnClose": "Close",
 "rh140": "New name and icon: RateDeck. About section with version, what is new and links to the website, GitHub and privacy policy.",
 "rh131": "Settings are kept on this computer and back up to your Google account automatically; restore on a new computer, or use a JSON file.",
 "rh130": "Convert on any page (Alt+Shift+C), fee or manual rate, board sorting, crypto movers and an optional Grand Bazaar (Turkey) pack.",
 "wnBanner": "RateDeck {v}: new name and icon, plus an About section with what is new and useful links."
});
Object.assign(DICT.de, {
 "abAbout": "Über",
 "abNew": "Neuigkeiten",
 "lnSite": "Website",
 "lnGh": "GitHub",
 "lnPriv": "Datenschutz",
 "lnSupport": "Unterstützen",
 "wnMore": "Details",
 "wnClose": "Schließen",
 "rh140": "Neuer Name und neues Symbol: RateDeck. Bereich „Über“ mit Version, Neuigkeiten und Links zu Website, GitHub und Datenschutz.",
 "rh131": "Einstellungen bleiben auf diesem Computer und werden automatisch im Google-Konto gesichert; Wiederherstellung auf neuem Computer oder per JSON-Datei.",
 "rh130": "Umrechnen auf jeder Seite (Alt+Shift+C), Gebühr oder eigener Kurs, Sortierung, Krypto-Bewegungen und optionales Großer-Basar-Paket (Türkei).",
 "wnBanner": "RateDeck {v}: neuer Name und neues Symbol, dazu ein Bereich „Über“ mit Neuigkeiten und Links."
});
Object.assign(DICT.es, {
 "abAbout": "Acerca de",
 "abNew": "Novedades",
 "lnSite": "Sitio web",
 "lnGh": "GitHub",
 "lnPriv": "Privacidad",
 "lnSupport": "Apoyar",
 "wnMore": "Detalles",
 "wnClose": "Cerrar",
 "rh140": "Nuevo nombre e icono: RateDeck. Sección Acerca de con versión, novedades y enlaces al sitio web, GitHub y privacidad.",
 "rh131": "Los ajustes se guardan en este ordenador y se copian automáticamente en tu cuenta de Google; restaura en otro ordenador o con un archivo JSON.",
 "rh130": "Convierte en cualquier página (Alt+Shift+C), comisión o tipo propio, orden del panel, cripto que más se mueven y paquete opcional del Gran Bazar (Turquía).",
 "wnBanner": "RateDeck {v}: nuevo nombre e icono, y una sección Acerca de con novedades y enlaces."
});
Object.assign(DICT.fr, {
 "abAbout": "À propos",
 "abNew": "Nouveautés",
 "lnSite": "Site web",
 "lnGh": "GitHub",
 "lnPriv": "Confidentialité",
 "lnSupport": "Soutenir",
 "wnMore": "Détails",
 "wnClose": "Fermer",
 "rh140": "Nouveau nom et nouvelle icône : RateDeck. Section À propos avec version, nouveautés et liens vers le site, GitHub et la confidentialité.",
 "rh131": "Les réglages restent sur cet ordinateur et sont sauvegardés automatiquement dans votre compte Google ; restauration sur un nouvel ordinateur ou par fichier JSON.",
 "rh130": "Conversion sur toute page (Alt+Shift+C), frais ou taux manuel, tri du tableau, plus fortes variations crypto et pack optionnel du Grand Bazar (Turquie).",
 "wnBanner": "RateDeck {v} : nouveau nom et nouvelle icône, avec une section À propos pour les nouveautés et les liens."
});

/* v1.5.0: simgede fiyat */
Object.assign(DICT.tr, {
 "bStyle": "Gösterim",
 "bsIcon": "Simgede rakam",
 "bsBadge": "Klasik rozet",
 "bsIconD": "Fiyat simgenin tamamına net piksel rakamlarla çizilir; alttaki renkli çizgi yönü gösterir. 3 basamak gösterilir, yukarı yuvarlanmaz (29.950 → 29,9). %100 ekran ölçeğinde K ve M sığmadığı için yazılmaz. Tam fiyat için simgenin üstüne gel.",
 "bsBadgeD": "Chrome'un kendi küçük rozeti; en fazla 4 karakter sığar.",
 "bTheme": "Simge rengi",
 "btAuto": "Otomatik",
 "rh150": "Araç çubuğunda fiyat artık simgenin tamamına büyük çiziliyor; 3 basamak, yukarı yuvarlama yok, açık/koyu temaya uyum. İsteyen klasik rozete dönebilir.",
 "wnBanner": "RateDeck {v}: araç çubuğundaki fiyat artık daha büyük ve okunaklı; yukarı yuvarlama yok."
});
Object.assign(DICT.en, {
 "bStyle": "Display",
 "bsIcon": "Number in icon",
 "bsBadge": "Classic badge",
 "bsIconD": "The price fills the whole icon in crisp pixel digits; the colored line underneath shows the direction. It shows 3 digits and never rounds up (29,950 → 29.9). At 100% display scale K and M do not fit, so they are left out. Hover the icon for the exact price.",
 "bsBadgeD": "Chrome's own small badge; fits 4 characters at most.",
 "bTheme": "Icon color",
 "btAuto": "Automatic",
 "rh150": "The toolbar price now fills the whole icon: 3 digits, no rounding up, matches light or dark mode. The classic badge is still available.",
 "wnBanner": "RateDeck {v}: the toolbar price is now bigger and easier to read, with no rounding up."
});
Object.assign(DICT.de, {
 "bStyle": "Darstellung",
 "bsIcon": "Zahl im Symbol",
 "bsBadge": "Klassisches Badge",
 "bsIconD": "Der Kurs füllt das ganze Symbol in scharfen Pixelziffern; die farbige Linie darunter zeigt die Richtung. Es werden 3 Stellen gezeigt, nie aufgerundet (29.950 → 29,9). Bei 100 % Bildschirmskalierung passen K und M nicht und entfallen. Für den genauen Kurs mit der Maus darauf zeigen.",
 "bsBadgeD": "Das kleine Chrome-Badge; höchstens 4 Zeichen.",
 "bTheme": "Symbolfarbe",
 "btAuto": "Automatisch",
 "rh150": "Der Kurs in der Symbolleiste füllt jetzt das ganze Symbol: 3 Stellen, kein Aufrunden, passend zu hell oder dunkel. Das klassische Badge bleibt wählbar.",
 "wnBanner": "RateDeck {v}: Der Kurs in der Symbolleiste ist jetzt größer und besser lesbar, ohne Aufrunden."
});
Object.assign(DICT.es, {
 "bStyle": "Visualización",
 "bsIcon": "Número en el icono",
 "bsBadge": "Insignia clásica",
 "bsIconD": "El precio ocupa todo el icono con cifras de píxel nítidas; la línea de color inferior indica la dirección. Muestra 3 cifras y nunca redondea hacia arriba (29.950 → 29,9). Con la escala de pantalla al 100 % no caben K ni M, así que se omiten. Pasa el ratón para ver el precio exacto.",
 "bsBadgeD": "La pequeña insignia de Chrome; caben 4 caracteres como máximo.",
 "bTheme": "Color del icono",
 "btAuto": "Automático",
 "rh150": "El precio de la barra ahora ocupa todo el icono: 3 cifras, sin redondear hacia arriba, adaptado al modo claro u oscuro. La insignia clásica sigue disponible.",
 "wnBanner": "RateDeck {v}: el precio de la barra es ahora más grande y legible, sin redondear hacia arriba."
});
Object.assign(DICT.fr, {
 "bStyle": "Affichage",
 "bsIcon": "Chiffre dans l’icône",
 "bsBadge": "Badge classique",
 "bsIconD": "Le cours remplit toute l’icône en chiffres pixel nets ; la ligne colorée dessous indique la direction. 3 chiffres affichés, jamais arrondis vers le haut (29 950 → 29,9). À l’échelle d’affichage 100 %, K et M ne tiennent pas et sont omis. Survolez l’icône pour le cours exact.",
 "bsBadgeD": "Le petit badge de Chrome ; 4 caractères au maximum.",
 "bTheme": "Couleur de l’icône",
 "btAuto": "Automatique",
 "rh150": "Le cours dans la barre remplit désormais toute l’icône : 3 chiffres, pas d’arrondi vers le haut, adapté au mode clair ou sombre. Le badge classique reste disponible.",
 "wnBanner": "RateDeck {v} : le cours dans la barre est plus grand et plus lisible, sans arrondi vers le haut."
});

/* v1.5.1: yazı ölçeği */
Object.assign(DICT.tr, {"rh151": "Yazı boyutları tek bir ölçeğe bağlandı (11, 12, 13 ve 15 px); ayarlardaki satır başlıkları, etiketler, düğmeler ve alanlar her sayfada aynı. Sığmayan ayar sekmeleri kenarda soluyor.", "wnBanner": "RateDeck {v}: yazı boyutları tüm sayfalarda tutarlı; sığmayan sekmeler artık belli oluyor."});
Object.assign(DICT.en, {"rh151": "Text sizes now follow one scale (11, 12, 13 and 15 px); row titles, labels, buttons and fields look the same on every page. Settings tabs that do not fit fade at the edge.", "wnBanner": "RateDeck {v}: consistent text sizes on every page; settings tabs that do not fit are now easy to spot."});
Object.assign(DICT.de, {"rh151": "Schriftgrößen folgen jetzt einer Skala (11, 12, 13 und 15 px); Zeilentitel, Beschriftungen, Schaltflächen und Felder sehen überall gleich aus. Nicht passende Tabs blenden am Rand aus.", "wnBanner": "RateDeck {v}: einheitliche Schriftgrößen auf allen Seiten; nicht passende Tabs sind jetzt erkennbar."});
Object.assign(DICT.es, {"rh151": "Los tamaños de texto siguen ahora una escala (11, 12, 13 y 15 px); títulos, etiquetas, botones y campos se ven igual en todas las páginas. Las pestañas que no caben se difuminan en el borde.", "wnBanner": "RateDeck {v}: tamaños de texto coherentes en todas las páginas; las pestañas que no caben ahora se notan."});
Object.assign(DICT.fr, {"rh151": "Les tailles de texte suivent désormais une échelle (11, 12, 13 et 15 px) ; titres, libellés, boutons et champs sont identiques sur toutes les pages. Les onglets qui ne tiennent pas s’estompent au bord.", "wnBanner": "RateDeck {v} : tailles de texte cohérentes sur toutes les pages ; les onglets qui ne tiennent pas sont visibles."});

/* v1.5.2: ayar gezinmesi */
Object.assign(DICT.tr, {"rh152": "Ayar sekmeleri artık kaydırma gerektirmiyor: geniş pencerede simgeli sol menü, dar listede 4×2 ızgara. Portföy kâr/zararı tek satırda.", "wnBanner": "RateDeck {v}: ayarlarda tüm bölümler tek bakışta; kaydırmak gerekmiyor."});
Object.assign(DICT.en, {"rh152": "Settings sections no longer need scrolling: a side menu with icons in the wide window, a 4×2 grid in the compact list. Portfolio profit/loss fits on one line.", "wnBanner": "RateDeck {v}: every settings section is visible at a glance; no scrolling needed."});
Object.assign(DICT.de, {"rh152": "Einstellungsbereiche ohne Scrollen: Seitenmenü mit Symbolen im breiten Fenster, 4×2-Raster in der kompakten Liste. Gewinn/Verlust im Portfolio passt in eine Zeile.", "wnBanner": "RateDeck {v}: alle Einstellungsbereiche auf einen Blick, ohne Scrollen."});
Object.assign(DICT.es, {"rh152": "Las secciones de ajustes ya no requieren desplazarse: menú lateral con iconos en la ventana ancha y cuadrícula 4×2 en la lista compacta. La ganancia/pérdida de la cartera cabe en una línea.", "wnBanner": "RateDeck {v}: todas las secciones de ajustes a la vista, sin desplazarse."});
Object.assign(DICT.fr, {"rh152": "Les sections des réglages n’exigent plus de défilement : menu latéral avec icônes en fenêtre large, grille 4×2 en liste compacte. Le gain/perte du portefeuille tient sur une ligne.", "wnBanner": "RateDeck {v} : toutes les sections des réglages visibles d’un coup d’œil, sans défilement."});

/* v1.6.0: bağlantı yok, terimler, metinler */
Object.assign(DICT.tr, {
 "netOff": "İnternet bağlantısı yok.",
 "netDown": "Fiyat kaynaklarına şu an ulaşılamıyor.",
 "netLast": "Son bilinen fiyatlar gösteriliyor; bağlantı gelince kendiliğinden güncellenir.",
 "netRetry": "Bağlantı gelince fiyatlar kendiliğinden yüklenir.",
 "stOff": "Bağlantı yok",
 "stDown": "Kaynaklara ulaşılamıyor",
 "lastKnown": "Son: {t}",
 "tipLastKnown": "Son bilinen fiyat · {t}",
 "noHistOff": "Bağlantı yok; grafik bağlantı gelince yüklenir.",
 "boardHint": "Sürükleyerek sırala. Yıldızlı kalem araç çubuğu simgesinde görünür.",
 "pin": "Araç çubuğunda göster",
 "unpin": "Araç çubuğundan kaldır",
 "badge": "Araç çubuğu simgesi",
 "addPin": "Araç çubuğuna ekle",
 "pinned": "Araç çubuğunda",
 "badgeD": "Panom'da yıldızladığın kalemler araç çubuğu simgesinde görünür; birden fazlaysa 30 sn'de bir sırayla değişir.",
 "alDesc": "Alarmlar arka planda 30 sn'de bir kontrol edilir, koşul gerçekleşince sistem bildirimi gelir.",
 "rh160": "Bağlantı yokken üstte uyarı bandı ve son bilinen fiyatlar (saatiyle); açılışta fiyatlar beklemeden görünür. Daha okunaklı renkler, \"araç çubuğu\" adlandırması, Kapalıçarşı adları 5 dilde.",
 "wnBanner": "RateDeck {v}: bağlantı kopunca son bilinen fiyatlar ve uyarı bandı; daha okunaklı renkler."
});
Object.assign(DICT.en, {
 "netOff": "No internet connection.",
 "netDown": "Price sources can't be reached right now.",
 "netLast": "Showing the last known prices; they update by themselves when the connection is back.",
 "netRetry": "Prices load by themselves when the connection is back.",
 "stOff": "No connection",
 "stDown": "Sources unreachable",
 "lastKnown": "Last: {t}",
 "tipLastKnown": "Last known price · {t}",
 "noHistOff": "No connection; the chart loads when the connection is back.",
 "boardHint": "Drag to reorder. The starred item is shown on the toolbar icon.",
 "pin": "Show in toolbar",
 "unpin": "Remove from toolbar",
 "badge": "Toolbar icon",
 "addPin": "Add to toolbar",
 "pinned": "In toolbar",
 "badgeD": "Items you star in My board appear on the toolbar icon; with several, they take turns every 30 s.",
 "rh160": "A banner and the last known prices (with their time) when the connection drops; prices show instantly on opening. More readable colors, \"toolbar\" naming, Grand Bazaar names in 5 languages.",
 "wnBanner": "RateDeck {v}: last known prices and a banner when the connection drops; more readable colors."
});
Object.assign(DICT.de, {
 "netOff": "Keine Internetverbindung.",
 "netDown": "Die Kursquellen sind gerade nicht erreichbar.",
 "netLast": "Es werden die zuletzt bekannten Kurse gezeigt; sie aktualisieren sich, sobald die Verbindung zurück ist.",
 "netRetry": "Die Kurse laden automatisch, sobald die Verbindung zurück ist.",
 "stOff": "Keine Verbindung",
 "stDown": "Quellen nicht erreichbar",
 "lastKnown": "Zuletzt: {t}",
 "tipLastKnown": "Zuletzt bekannter Kurs · {t}",
 "noHistOff": "Keine Verbindung; der Chart lädt, sobald die Verbindung zurück ist.",
 "boardHint": "Zum Sortieren ziehen. Der markierte Eintrag erscheint im Symbolleisten-Symbol.",
 "pin": "In der Symbolleiste zeigen",
 "unpin": "Aus der Symbolleiste entfernen",
 "badge": "Symbolleisten-Symbol",
 "addPin": "Zur Symbolleiste",
 "pinned": "In Symbolleiste",
 "badgeD": "Markierte Einträge aus Meine Liste erscheinen im Symbolleisten-Symbol; mehrere wechseln sich alle 30 s ab.",
 "rh160": "Hinweisleiste und zuletzt bekannte Kurse (mit Uhrzeit), wenn die Verbindung fehlt; Kurse erscheinen sofort beim Öffnen. Besser lesbare Farben, Benennung „Symbolleiste“, Großer-Basar-Namen in 5 Sprachen.",
 "wnBanner": "RateDeck {v}: zuletzt bekannte Kurse und Hinweisleiste ohne Verbindung; besser lesbare Farben."
});
Object.assign(DICT.es, {
 "netOff": "Sin conexión a internet.",
 "netDown": "Ahora no se puede acceder a las fuentes de precios.",
 "netLast": "Se muestran los últimos precios conocidos; se actualizan solos cuando vuelva la conexión.",
 "netRetry": "Los precios se cargarán solos cuando vuelva la conexión.",
 "stOff": "Sin conexión",
 "stDown": "Fuentes no disponibles",
 "lastKnown": "Último: {t}",
 "tipLastKnown": "Último precio conocido · {t}",
 "noHistOff": "Sin conexión; el gráfico se cargará cuando vuelva la conexión.",
 "pin": "Mostrar en la barra",
 "unpin": "Quitar de la barra",
 "badge": "Icono de la barra",
 "addPin": "Añadir a la barra",
 "pinned": "En la barra",
 "badgeD": "Los elementos con estrella en Mi panel aparecen en el icono de la barra; si hay varios, se alternan cada 30 s.",
 "rh160": "Aviso y últimos precios conocidos (con su hora) cuando se corta la conexión; los precios aparecen al abrir. Colores más legibles, nombre «barra», nombres del Gran Bazar en 5 idiomas.",
 "wnBanner": "RateDeck {v}: últimos precios conocidos y aviso sin conexión; colores más legibles."
});
Object.assign(DICT.fr, {
 "netOff": "Pas de connexion internet.",
 "netDown": "Les sources de cours sont injoignables pour le moment.",
 "netLast": "Derniers cours connus affichés ; ils se mettront à jour au retour de la connexion.",
 "netRetry": "Les cours se chargeront au retour de la connexion.",
 "stOff": "Pas de connexion",
 "stDown": "Sources injoignables",
 "lastKnown": "Dernier : {t}",
 "tipLastKnown": "Dernier cours connu · {t}",
 "noHistOff": "Pas de connexion ; le graphique se chargera au retour de la connexion.",
 "pin": "Afficher dans la barre",
 "unpin": "Retirer de la barre",
 "badge": "Icône de la barre",
 "addPin": "Ajouter à la barre",
 "pinned": "Dans la barre",
 "badgeD": "Les éléments étoilés de Mon tableau s’affichent sur l’icône de la barre ; s’il y en a plusieurs, ils alternent toutes les 30 s.",
 "rh160": "Bandeau et derniers cours connus (avec l’heure) en cas de coupure ; les cours s’affichent dès l’ouverture. Couleurs plus lisibles, appellation « barre », noms du Grand Bazar en 5 langues.",
 "wnBanner": "RateDeck {v} : derniers cours connus et bandeau sans connexion ; couleurs plus lisibles."
});
Object.assign(DICT.tr, {"netLast2": "Son bilinen fiyatlar gösteriliyor; otomatik yeniden deneniyor.", "netRetry2": "Otomatik yeniden deneniyor."});
Object.assign(DICT.en, {"netLast2": "Showing the last known prices; retrying automatically.", "netRetry2": "Retrying automatically."});
Object.assign(DICT.de, {"netLast2": "Es werden die zuletzt bekannten Kurse gezeigt; neuer Versuch läuft automatisch.", "netRetry2": "Neuer Versuch läuft automatisch."});
Object.assign(DICT.es, {"netLast2": "Se muestran los últimos precios conocidos; reintentando automáticamente.", "netRetry2": "Reintentando automáticamente."});
Object.assign(DICT.fr, {"netLast2": "Derniers cours connus affichés ; nouvel essai automatique.", "netRetry2": "Nouvel essai automatique."});

/* grafik notları: eski kayıt ve altın token'ı yedeği */
Object.assign(DICT.tr, {"histOld": "Kayıtlı grafik, güncel değil: {t}", "histTok": "Grafik PAXG altın coin'inden, yaklaşıktır"});
Object.assign(DICT.en, {"histOld": "Saved chart, not current: {t}", "histTok": "Shape from the PAXG gold token, not spot gold"});
Object.assign(DICT.de, {"histOld": "Altes Diagramm, Stand: {t}", "histTok": "Verlauf: Gold-Token PAXG, nicht Spot"});
Object.assign(DICT.es, {"histOld": "Gráfico guardado, sin actualizar: {t}", "histTok": "Forma del token de oro PAXG, no del oro al contado"});
Object.assign(DICT.fr, {"histOld": "Graphique enregistré, pas à jour : {t}", "histTok": "Courbe du jeton or PAXG, pas de l’or au comptant"});

/* v1.6.1: net 16 px simge, sıkı yerleşim */
Object.assign(DICT.tr, {"rh161": "Araç çubuğundaki fiyat %100 ekran ölçeğinde de okunuyor: 16 px simge artık bulanık yazı yerine net piksel rakamlarla çiziliyor. Yazılar ve düğmeler bir kademe küçüldü, ayarlardaki üst boşluklar kısaldı, pencere daha derli toplu.", "wnBanner": "RateDeck {v}: araç çubuğundaki fiyat artık her ekranda net; daha derli toplu yazı ve aralıklar."});
Object.assign(DICT.en, {"rh161": "The toolbar price is readable at 100% display scale too: the 16 px icon now uses crisp pixel digits instead of blurry text. Text and buttons are one step smaller, settings have less empty space at the top, and the window is tidier.", "wnBanner": "RateDeck {v}: a crisp toolbar price on every screen; tidier text and spacing."});
Object.assign(DICT.de, {"rh161": "Der Kurs in der Symbolleiste ist auch bei 100 % Skalierung lesbar: Das 16-px-Symbol nutzt jetzt scharfe Pixelziffern statt unscharfer Schrift. Texte und Schaltflächen sind eine Stufe kleiner, oben in den Einstellungen gibt es weniger Leerraum, das Fenster wirkt aufgeräumter.", "wnBanner": "RateDeck {v}: scharfer Kurs in der Symbolleiste auf jedem Bildschirm; aufgeräumtere Schrift und Abstände."});
Object.assign(DICT.es, {"rh161": "El precio de la barra se lee también con la escala de pantalla al 100 %: el icono de 16 px usa ahora cifras de píxel nítidas en lugar de texto borroso. Textos y botones un punto más pequeños, menos espacio vacío arriba en los ajustes y una ventana más ordenada.", "wnBanner": "RateDeck {v}: precio nítido en la barra en cualquier pantalla; textos y espacios más ordenados."});
Object.assign(DICT.fr, {"rh161": "Le cours dans la barre est lisible aussi à l’échelle d’affichage 100 % : l’icône de 16 px utilise désormais des chiffres pixel nets au lieu d’un texte flou. Textes et boutons un cran plus petits, moins d’espace vide en haut des réglages, fenêtre plus soignée.", "wnBanner": "RateDeck {v} : un cours net dans la barre sur tous les écrans ; textes et espacements plus soignés."});

/* v1.6.2: kart grafikleri önbellekten anında, arkada tazeleniyor */
Object.assign(DICT.tr, {"rh162": "Kartlardaki mini grafikler açılışta hemen ve güncel: kart ile detay aynı grafik verisini paylaşıyor, kayıtlı veri anında çiziliyor ve arkada tazeleniyor. Kripto grafikleri pencere açıkken 2 dakikada bir yenileniyor (önce 10 dk), yeni saat başladığında canlı fiyatla ilerliyor. Eski fiyat grafiğin ucunda sahte düşüş göstermiyor.", "wnBanner": "RateDeck {v}: kart grafikleri açılışta anında ve güncel."});
Object.assign(DICT.en, {"rh162": "Card mini charts are instant and current on open: cards and the detail view share the same chart data, saved data is drawn at once and refreshed in the background. Crypto charts refresh every 2 minutes while the popup is open (was 10) and roll forward with the live price when a new hour starts. An old price no longer draws a fake drop at the end of the chart.", "wnBanner": "RateDeck {v}: card charts are instant and up to date on open."});
Object.assign(DICT.de, {"rh162": "Die Mini-Charts der Karten sind beim Öffnen sofort aktuell: Karten und Detailansicht teilen dieselben Chartdaten, gespeicherte Daten erscheinen sofort und werden im Hintergrund aktualisiert. Krypto-Charts werden bei geöffnetem Fenster alle 2 Minuten aktualisiert (vorher 10) und laufen zur vollen Stunde mit dem Live-Kurs weiter. Ein alter Kurs zeichnet keinen falschen Einbruch mehr am Chartende.", "wnBanner": "RateDeck {v}: Karten-Charts beim Öffnen sofort aktuell."});
Object.assign(DICT.es, {"rh162": "Los minigráficos de las tarjetas son inmediatos y actuales al abrir: tarjetas y vista de detalle comparten los mismos datos, los datos guardados se dibujan al instante y se actualizan en segundo plano. Los gráficos cripto se actualizan cada 2 minutos con la ventana abierta (antes 10) y avanzan con el precio en vivo al empezar una nueva hora. Un precio antiguo ya no dibuja una caída falsa al final del gráfico.", "wnBanner": "RateDeck {v}: gráficos de tarjetas inmediatos y actualizados al abrir."});
Object.assign(DICT.fr, {"rh162": "Les mini-graphiques des cartes sont immédiats et à jour à l’ouverture : cartes et vue détaillée partagent les mêmes données, les données enregistrées s’affichent aussitôt et sont actualisées en arrière-plan. Les graphiques crypto s’actualisent toutes les 2 minutes fenêtre ouverte (10 avant) et avancent avec le cours en direct à chaque nouvelle heure. Un ancien cours ne dessine plus de fausse baisse en fin de graphique.", "wnBanner": "RateDeck {v} : graphiques des cartes immédiats et à jour à l’ouverture."});

/* v1.6.3: fiyat denetimi, gün içi grafik yedeği */
Object.assign(DICT.tr, {"rh163": "Altın/TL ve gram altın/TL'deki yanlış fiyat düzeltildi. Bu yüzden kapanan \"Bir kez\" alarmların varsa yeniden aç. Beş döviz ve altında gün içi grafik artık yedek kaynaktan da geliyor.", "wnBanner": "RateDeck {v}: Altın/TL ve gram altın/TL'deki yanlış fiyat düzeltildi. Bu yüzden kapanan \"Bir kez\" alarmların varsa yeniden aç."});
Object.assign(DICT.en, {"rh163": "Fixed a wrong price for gold/TRY and gram gold/TRY. If this switched off any of your one-time alerts, turn them back on. Intraday charts for five currencies and gold now also have a backup source.", "wnBanner": "RateDeck {v}: Fixed a wrong price for gold/TRY and gram gold/TRY. If this switched off any of your one-time alerts, turn them back on."});
Object.assign(DICT.de, {"rh163": "Falscher Kurs bei Gold/TRY und Gramm Gold/TRY behoben. Falls dadurch einmalige Alarme beendet wurden, aktiviere sie wieder. Intraday-Diagramme für fünf Währungen und Gold kommen jetzt auch aus einer Ersatzquelle.", "wnBanner": "RateDeck {v}: Falscher Kurs bei Gold/TRY und Gramm Gold/TRY behoben. Falls dadurch einmalige Alarme beendet wurden, aktiviere sie wieder."});
Object.assign(DICT.es, {"rh163": "Corregido el precio erróneo de oro/TRY y gramo de oro/TRY. Si esto desactivó alguna alerta de una sola vez, vuelve a activarla. El gráfico intradía de cinco divisas y del oro ahora también llega de una fuente de respaldo.", "wnBanner": "RateDeck {v}: Corregido el precio erróneo de oro/TRY y gramo de oro/TRY. Si esto desactivó alguna alerta de una sola vez, vuelve a activarla."});
Object.assign(DICT.fr, {"rh163": "Prix erroné corrigé pour l'or/TRY et le gramme d'or/TRY. Si cela a désactivé des alertes à usage unique, réactive-les. Le graphique intrajournalier de cinq devises et de l'or vient désormais aussi d'une source de secours.", "wnBanner": "RateDeck {v} : Prix erroné corrigé pour l'or/TRY et le gramme d'or/TRY. Si cela a désactivé des alertes à usage unique, réactive-les."});
