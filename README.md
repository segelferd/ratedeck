# RateDeck

**Browser extension for live crypto, currency and gold prices - a deck of price cards in your toolbar, with alerts, a converter, a portfolio and automatic source fallback. Chrome.**

Bitcoin next to the euro next to gold, streaming live, one click away. RateDeck keeps the prices you care about on a deck of cards and quietly switches to another source when one stops answering.

[![Version](https://img.shields.io/github/v/release/segelferd/ratedeck?label=version)](https://github.com/segelferd/ratedeck/releases/latest) ![Manifest V3](https://img.shields.io/badge/manifest-v3-blue) ![Languages](https://img.shields.io/badge/languages-EN%20%C2%B7%20TR%20%C2%B7%20DE%20%C2%B7%20ES%20%C2%B7%20FR-informational) [![License](https://img.shields.io/badge/license-PolyForm%20Noncommercial-lightgrey)](LICENSE)

🌐 **Website:** [segelferd.github.io/ratedeck](https://segelferd.github.io/ratedeck/) · **Current version:** 1.6.3 · [Download](https://github.com/segelferd/ratedeck/releases/latest) · [Changelog](CHANGELOG.md) · [Privacy](https://segelferd.github.io/ratedeck/privacy/)

<p align="center"><img src="docs/assets/img/cards_en.png" alt="RateDeck price cards" width="560"></p>

## Features

### 📈 Live price deck
- **Crypto, currencies and metals side by side** - BTC, ETH, SOL and more from the exchange stream; EUR, GBP, JPY and most other world currencies; gold and silver per ounce or per gram, platinum and palladium per ounce
- **24h change, bid and ask, mini charts** on every card
- **Cards or a compact list**, dark, light or system theme
- **Board sorting** - your own order (drag and drop), biggest gainers, biggest losers or by name
- **Search and add** any coin pair or currency from Settings; choose the quote currency for currencies and metals (USD by default)
- **Movers** - the biggest 24h crypto gainers and losers, one click to add

### 🔔 Toolbar icon and alerts
- **Price in the toolbar icon** - the price you pin fills the whole icon (3 digits, never rounded up, green or red line for direction, light or dark), or Chrome's classic badge if you prefer; pin several and they take turns
- **Price alerts** above, below or on a % move, one-shot or repeating, as desktop notifications even when the popup is closed
- **Alert history** with CSV export

### 📊 Charts
- **1 day, 1 week and 1 month** chart for every card, with open, high, low and change
- Hover to read any point; **CSV export** of the chart data

### 🔁 Converter
- Any currency, coin or metal, at **market rate**, **with a fee (%)** or with **your own rate**
- **Convert on any page** - select an amount, right-click "Convert with RateDeck" or press `Alt+Shift+C`; the result appears in a small bubble next to your selection

### 💼 Portfolio
- Enter quantity and cost per card; see total value and profit or loss in your own currency
- **CSV export** (semicolon and decimal comma for locales that use them, so Excel opens it cleanly)

### 🛡️ Built not to go dark
Every data type has 3 to 5 independent sources and fails over automatically:

| Data | Source order |
|---|---|
| Crypto live | Kraken WebSocket → Coinbase Exchange → Binance |
| Crypto history | Kraken → Coinbase Exchange → Binance |
| Currencies and metals | Swissquote → Yahoo Finance → Coinbase → currency-api (daily) → Frankfurter (daily) |
| Movers | Binance → Coinbase Exchange → Kraken |
| 1-day chart backup | EUR, GBP, AUD, CAD and CHF: Kraken. Gold: the PAXG gold token on Kraken → Coinbase Exchange (marked on the chart) |

Currency and metal prices are also checked against a second source when one can be reached; if none can, a fresh price is shown without this check. If the sources disagree and none can be confirmed, RateDeck keeps the last confirmed price with its time instead of showing a doubtful one.

The **Sources** tab shows each source's status and response time and can test all of them. If your own connection drops, a banner says so and the last known prices stay on screen with their time; everything refreshes by itself when the connection is back. An optional notification tells you when every live source for a data type has been down for 10 minutes, and when it recovers.

### 🇹🇷 Optional Turkey pack
- Istanbul Grand Bazaar (Kapalıçarşı) prices only: 14 currencies, gram, has, quarter, half, full, Ata, gremse and five-coin gold, 22 and 14 karat, gram silver
- Source order: Harem Altın (live stream) → canlidoviz → doviz.com → calculated (Grand Bazaar gram price × standard fine-gold content, clearly labelled)
- **Off by default**; Chrome asks for permission when you turn it on, and those sites are never contacted while it is off

### ☁️ Backup
- Settings stay in your browser and **back up to your Google account automatically** through Chrome sync (about 30 seconds after a change)
- On a new computer RateDeck offers to restore the backup and never overwrites it until you decide
- **JSON file** export and import, with a summary before anything is replaced

### ✨ Interface
- 5 languages: English, Türkçe, Deutsch, Español, Français (follows the browser, switchable)
- Keyboard: `Alt+Shift+K` opens RateDeck, `Alt+Shift+C` converts the selection
- Full-tab view, incognito support, What's new and About section with links

## Installation

### Chrome Web Store
[Chrome Web Store](https://chromewebstore.google.com/detail/mmdfoefgbboibaaaollodlkdcgkbfjpk)

### Manual Install (Developer Mode)
1. Download **[ratedeck_v1.6.3_github.zip](https://github.com/segelferd/ratedeck/releases/latest/download/ratedeck_v1.6.3_github.zip)** from the [latest release](https://github.com/segelferd/ratedeck/releases/latest) (or clone this repository)
2. Unzip it to a folder
3. Go to `chrome://extensions/` and enable **Developer mode**
4. Click **Load unpacked** and select the folder

The GitHub build has a fixed extension ID (`obndheldfagjginhhlmocfjbflgmbbbm`), so its settings and Google backup carry over between computers and updates. The Chrome Web Store build has its own ID; the two keep separate settings.

## File Structure

```
├── background.js      # Service worker - toolbar icon, alerts, source health, auto backup, context menu, in-page bubble
├── popup.html/.js/.css# Popup and full-tab UI - cards, list, detail chart, converter, settings, backup
├── sources.js         # Data layer - all price sources and their fallback chains, Turkey pack
├── shared.js          # Shared helpers - formatting, labels, settings migration, backup and restore
├── i18n.js            # In-app translations (5 languages) and number formatting
├── _locales/          # Store name and description in 5 languages
├── fonts/             # Inter (SIL Open Font License, see fonts/OFL.txt)
├── icons/             # Extension icons
├── docs/              # Website (GitHub Pages) and privacy policy
└── manifest.json      # Manifest V3
```

## Permissions

| Permission | Reason |
|---|---|
| `storage` | Watchlist, settings, alerts and portfolio in the browser; `storage.sync` only for the optional backup in your own Google account |
| `alarms` | Refresh the toolbar icon and check alerts every 30 seconds while the popup is closed |
| `notifications` | Price alerts and the optional source outage notice |
| `contextMenus` | "Convert with RateDeck" on selected text |
| `scripting` + `activeTab` | Read the selected amount and show the conversion bubble, only in the tab you act on and only when you ask |
| host: `api.kraken.com`, `api.exchange.coinbase.com`, `data-api.binance.vision` | Crypto prices and history; `api.kraken.com` and `api.exchange.coinbase.com` also give backup 1-day charts for five currencies and gold, and Kraken a gold price check |
| host: `forex-data-feed.swissquote.com`, `query1.finance.yahoo.com`, `api.coinbase.com` | Currency and metal prices |
| host: `cdn.jsdelivr.net`, `*.currency-api.pages.dev`, `api.frankfurter.dev` | Daily reference rates and history |
| optional host: `canlidoviz.com`, `kur.doviz.com`, `altin.doviz.com`, `hrmsocketonly.haremaltin.com` | Requested only when you turn on the Turkey pack |

## Technical Highlights

- **Live WebSocket** for crypto (Kraken v2) with REST fallbacks
- **Health tracking per source** - cooldown after failures, periodic probes, automatic return to the preferred source
- **Zero dependencies** - vanilla JS, no build step
- **Manifest V3** service worker with alarms; no remote code
- **Locale-aware numbers** via `Intl.NumberFormat`

## Privacy

RateDeck does not collect, transmit or store any personal data externally. It only downloads public price data; settings stay in your browser and, if Chrome sync is on, in your own Google account. See the [Privacy Policy](https://segelferd.github.io/ratedeck/privacy/).

Prices can be delayed and may differ from your bank or broker. RateDeck is an information tool, not financial advice.

## Support

If you find RateDeck useful, consider supporting the project:

- **Buy Me a Coffee:** [buymeacoffee.com/segelferd](https://buymeacoffee.com/segelferd)
- **Bitcoin:** `bc1q7cmtp9vd6wmztxun0702whyve53u5xld2g82qp`

## License

[PolyForm Noncommercial 1.0.0](LICENSE) © 2026 Segelferd - free for personal, hobby, and noncommercial use. See [LICENSE](LICENSE) and [NOTICE](NOTICE) for full terms.
