# Changelog

All notable changes to RateDeck. Versions follow `major.minor.patch`: patch = fix, minor = new feature.

## 1.6.3 - 2027-01-01
- **Wrong prices fixed:** in 1.6.2 gold/TRY and gram gold/TRY could show about 7.5 times too low, because the first source sent a wrong price. Some pairs without the dollar, such as RUB/JPY and EUR/RUB, were wrong too. Cards, alerts and the portfolio used these prices.
- **Prices are checked:** dollar rates are compared with a second source, and a direct cross price with the price calculated through the dollar. If the other sources cannot be reached, a fresh price is shown without this check. Quotes with an unusually wide gap between bid and ask are skipped.
- **When sources disagree** and none can be confirmed, the last confirmed price stays on the card with its time, and alerts skip that round. For the Syrian pound (SYP) the sources disagree, so no new price is shown; its card may say "Offline" or show the last known price.
- Last known prices saved by older versions for pairs without the dollar are not shown until a fresh price arrives.
- **Backup for 1-day charts:** when Yahoo Finance has no intraday data, EUR, GBP, AUD, CAD and CHF charts come from Kraken, and gold from the PAXG gold token on Kraken or Coinbase. The chart says so for PAXG, because it is not spot gold. There is no such backup for the lira, yen, silver, platinum and palladium.
- A chart drawn from old saved data now says so with its date, and the live price is not added to its end.
- **Alert history:** when several alerts go off at the same moment, all of them are written to the history. Before, only one was.
- **Please check your alerts:** a one-time alert that was switched off by the wrong price has to be turned on again. An alert you set against a wrong price may go off once.
- No new permissions.

## 1.6.2 - 2026-12-12
- **Card charts current on open:** the card mini chart used its own cache for up to 10 minutes and only refreshed every 10 minutes while the popup was open, while the detail view always fetched fresh data. During a fast move (BTC +4%) the card and the detail chart showed different shapes until the card caught up. Cards and the detail view now share one chart cache per item and range: saved data is drawn at once (measured 0.16 s on reopen, no request), refreshed in the background when older than 1 minute for crypto 24h (0.4 s on a fresh open), and a single request serves both. Opening the detail of a card now shows its chart instantly.
- Crypto card charts refresh every 2 minutes while the popup is open (was 10). The last, still-open hourly candle follows the live price; when a new hour starts a new point is added and the 24 hour window moves on.
- A last known (old) price is no longer appended to the chart, so the chart end no longer shows a fake drop before the live price arrives. The 24h high/low is kept with the last known prices, so the card label does not jump from "24h" to the range on open.
- Offline: if fresh data cannot be fetched, the last saved chart is shown even if it is older.
- Old chart cache entries are removed on browser start and update.

## 1.6.1 - 2026-12-09
- **Readable toolbar price at 100% display scale:** at normal scale Chrome shows the 16 px icon, where the smoothed vector digits blurred into an unreadable smudge. The 16 px icon is now drawn with crisp pixel digits (4×9, switching to 3×9 when four digits are needed), checked in a real Chromium toolbar in dark and light themes. At 125% and above the sharper 24/32 px icon with the K/M suffix is used as before. K and M do not fit at 16 px, so they are left out there (49.5 = 49.5K); hovering the icon still shows the exact price.
- **Tidier layout:** Inter looks larger than system fonts at the same size, so text, buttons, fields and icons are one step smaller (body 12 px). The settings header and the space above each section are shorter, the side menu is narrower, and the popup is 580 px wide (360 px in the list view).
- Store screenshots and website gallery updated.

## 1.6.0 - 2026-12-09
- **No connection, no blank cards:** the last prices are saved every 15 seconds. When the connection drops, a banner says "No internet connection" (or "Price sources can't be reached" when only the sources are down) and the cards keep showing the last known prices, dimmed, with their time. Prices also appear instantly when the popup opens instead of a dash. Everything refreshes by itself within seconds of reconnecting.
- Offline failures no longer count against a source: cooldowns do not grow and no outage notification is sent while your own connection is down.
- The detail page shows "Last known price" with the time, and an empty chart says the connection is missing instead of "no data".
- **Readable colors (WCAG AA 4.5:1):** secondary grey text, labels, chart axis and blue buttons were below the minimum in both themes (as low as 2.3:1 in light). All text now meets it; the pinned-item button in the light theme was nearly invisible (1.6:1) and is fixed.
- **Naming:** since 1.5.0 the price is drawn in the icon, so "badge" was misleading. Buttons and settings now say "Toolbar"/"Show in toolbar"; "badge" remains only for the classic badge option.
- Status line: with an empty watchlist it no longer says "Connecting" forever.
- Grand Bazaar product names (quarter, half, full, Ata gold and others) are translated in English, German, Spanish and French.
- Turkish alert description said "Windows notification"; it is now "system notification" like the other languages.
- Daily reference rates: a day the source never published (e.g. 2026-12-03) is remembered and no longer requested on every chart.

## 1.5.2 - 2026-12-09
- **Settings navigation without scrolling:** the single tab row needed sideways scrolling with no hint that more sections existed. In the wide window the sections are now a side menu with icons; in the compact list they are a 4×2 grid of icon tiles. All 8 sections are visible at once in every language.
- Portfolio: the profit/loss amount stays on one line; the percentage moved next to the label.
- Store screenshots and website gallery updated.

## 1.5.1 - 2026-12-09
- **One text scale:** the popup used 17 different font sizes (10 to 14.5 px for ordinary text alone). Text now uses four sizes: 11 px (axis labels, small tags), 12 px (descriptions, labels, notes), 13 px (body, buttons, tabs, fields) and 15 px (titles). Price figures keep their own sizes (16, 18, 22, 28, 36 px).
- Settings row titles were larger (14.5 px) than the section headings above them (13 px); they now sit below the headings in the hierarchy.
- Field labels were 10.5 to 13 px depending on the tab; all are now 12 px semi-bold. Inputs and selects share one weight.
- The search box, chips, buttons, notes and the converter result now match the rest of the page.
- Settings tabs that do not fit (German, French and the compact list) fade at the edge and scroll with the mouse wheel; the Backup tab was hidden off-screen in Turkish before.
- The on-page conversion bubble uses the same scale.

## 1.5.0 - 2026-12-08
- **Price in the icon:** the pinned price is now drawn across the whole toolbar icon instead of Chrome's small badge, about 1.4× taller digits. A thin green or red line underneath shows the direction. Sharp at 100%, 150% and 200% display scaling.
- **No rounding up, more precision:** 3 significant digits, cut instead of rounded (29,950 shows 29.9K, not 30K; 98,420 shows 98.4K). The K/M suffix is drawn smaller so the digits stay large. The classic badge also cuts instead of rounding (29K, not 30K).
- **Icon color:** Automatic (follows Chrome's light or dark mode), Dark or Light. Light mode uses a light-grey tile with black digits.
- **Classic badge** is still available in Settings > Appearance > Toolbar badge.
- Hovering the icon still shows the exact price and the change.

## 1.4.0 - 2026-12-07
First public release under the name RateDeck.
- **New name and icon:** RateDeck (formerly "Kur Takip"); a deck-of-cards icon with a rising line. Store name and description in 5 languages.
- **About section** (Settings > Appearance): version, what's new and links to the website, GitHub, privacy policy and support.
- **What's new banner** after an update, with a link to the About section.
- Compact list: the "Last update" time in the header now shortens with an ellipsis instead of being cut.
- File names: `ratedeck-backup-DATE.json`, `ratedeck-portfolio.csv`, `ratedeck-alert-history.csv`. Older backup files can still be loaded.
- Inter font license (`fonts/OFL.txt`) is now included.

## 1.3.1 - 2026-12-06
- **Settings are stored on this computer** (`storage.local`); settings from 1.3.0 are moved over automatically.
- **Backup to your Google account** through Chrome sync, about 30 seconds after a change, split into chunks to stay within sync limits. Settings > Backup shows the last backup, the backup in your account (date, device, version, size) and a two-step restore.
- **New computer:** if your account holds a backup from another device, RateDeck offers "Restore / Start fresh" and does not overwrite that backup until you choose.
- **JSON file backup:** export, and import with a summary and confirmation. Imported data is validated key by key.
- If a restored backup has the Turkey pack on but the browser permission is missing, the pack stays off and a note explains why.
- Fixed extension ID for the GitHub build, so settings and the Google backup carry over between computers.

## 1.3.0 - 2026-12
- **Convert on any page:** select an amount, then right-click or press `Alt+Shift+C`; the result appears in a bubble next to the selection (target currencies in Settings > Appearance). Pages that cannot be scripted open a small converter window instead.
- **Converter rate types:** market, with fee (%), or manual rate.
- **Outage notification:** when every live source for a data type is down for more than 10 minutes, and again when it recovers (Settings > Sources).
- **CSV export:** portfolio, alert history and chart data, with semicolon and decimal comma where the locale uses them.
- **Board sorting:** my order, change ↓, change ↑, by name.
- **Crypto movers:** biggest 24h gainers and losers (Binance → Coinbase → Kraken).
- **Turkey pack** (optional, off by default): Grand Bazaar (Kapalıçarşı) currency and gold prices only, with Harem Altın → canlidoviz → doviz.com → calculated fallback.

## 1.0.0 - 1.2.x - 2026-12
Development versions (not published):
- Live crypto cards from the Kraken WebSocket, currency and metal cards with bid and ask, toolbar badge, settings to search and add any pair.
- Global sources only, USD as the default quote currency.
- 2 to 5 automatic fallback sources for every data type, source health tracking and a Sources tab.
- Card and list views, dark/light/system themes, 5 languages.
- Detail charts, price alerts, converter, portfolio, full-tab view, keyboard shortcut.
