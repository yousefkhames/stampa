<p align="center"><img src="docs/logo.svg" width="96" alt="Stampa logo"></p>
<h1 align="center">Stampa</h1>
<p align="center"><b>A white-label digital stamp card for cafes and juice shops.</b><br>Arabic and English, RTL, runs entirely in the browser.</p>
<p align="center"><a href="https://yousefkhames.github.io/stampa/"><b>Open the live app</b></a></p>

<p align="center">
<img src="docs/2-card.png" width="23%" alt="Customer stamp card">
<img src="docs/4-branding.png" width="23%" alt="Branding settings with live preview">
<img src="docs/5-arabic-rtl.png" width="23%" alt="Arabic right-to-left card">
<img src="docs/3-insights.png" width="23%" alt="Insights">
</p>

## Screenshots

Captured from the live site (https://yousefkhames.github.io/stampa/).

<p>
  <img src="docs/screenshots/live-desktop.png" alt="stampa desktop view" width="640">
  <img src="docs/screenshots/live-mobile.png" alt="stampa mobile view" width="200">
</p>

## The pitch

Paper punch cards get lost. Stampa replaces them with a card the shop controls: the customer shows a short code (with a Code 39 barcode), the cashier finds them, taps **Stamp**, and when the card is full a reward is waiting. The shop sets its own name, logo, colors, currency, language, stamp count and reward in a settings screen, then exports that branding as a file, so one codebase can be set up for many shops.

## Features

- **Customer cards** with a stamp grid, a unique 6-character code (no look-alike letters) and a printable layout.
- **Fast counter**: search by code, phone or name; one-tap `+1` from results; Enter opens a single match.
- **Stamping**: +1, +2, +3, any number up to 50, or **by amount spent** (e.g. 1 stamp per 25 EGP). Extra stamps roll into the next card.
- **Rewards**: a full card creates a ready reward; redeem it with one tap. **Undo** reverses the last stamp or redemption.
- **Show code** screen with big code and Code 39 barcode for the customer's phone.
- **Card link**: copy a link that opens a read-only snapshot of the card on the customer's own phone.
- **Branding settings** with live preview: shop name, tagline, logo upload, stamp icon (or any emoji/text), color palettes or custom colors, stamps per reward, reward text, currency, terms.
- **Export and import** branding (JSON), full backup and restore (JSON), customers (CSV).
- **Insights**: customers, stamps, stamps today, redemptions, sales logged, 14-day chart, top customers.
- **Arabic and English**, full RTL layout, switchable at any time.
- Optional **staff PIN** lock, installable PWA with offline cache, demo data loader.

## Tech

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies, no server. State lives in `localStorage`. Core rules (stamps, rewards, undo, search, CSV, Code 39, settings validation) are in `js/logic.js` as pure functions and are unit tested.

```
index.html  css/style.css  js/logic.js  js/i18n.js  js/app.js  sw.js
tests/logic.test.js   unit tests (node --test)
tests/e2e.mjs         real Chrome click-through over the DevTools protocol
tests/shots.mjs       generates the screenshots in docs/
```

## Run and test

```
python3 -m http.server 8741     # any static server works
npm test                        # 11 unit tests, Node 20+
node tests/e2e.mjs http://127.0.0.1:8741/   # 23-step browser run, needs google-chrome
```

The e2e script also ran against the live GitHub Pages URL before release.

## Honest limits

- **No server, no sync.** Data exists only in the browser on the device the shop uses. Clearing site data erases it. Use *Backup all data* regularly. Two devices do not share customers.
- The **card link is a snapshot**, not a live card. It carries the count at the time it was copied and can be edited by anyone who has it, so it proves nothing. The shop's device is the only source of truth.
- The **staff PIN** is a convenience lock in the browser. It is not strong security: anyone with access to the browser's storage can bypass it.
- The barcode is shown for scanners and for reading by eye. The app has **no camera scanning**; the cashier types or scans the code into the search box (a USB or Bluetooth barcode scanner that types Code 39 works as a keyboard).
- No customer accounts, no SMS or WhatsApp sending, no online payments.
- Tested in Chrome (mobile viewport). Other browsers are expected to work but were not tested.

## License

MIT. See [LICENSE](LICENSE).

## Fonts, WhatsApp and limits (round 2)

- Cairo (SIL OFL) is bundled in `fonts/` (woff2) and precached by the service worker; no Google Fonts request.
- **Send on WhatsApp** on a customer with a phone number opens a WhatsApp message with their stamp count and card link. Local numbers starting with 0 get the country code from Settings (default 20, Egypt). Numbers typed with Arabic digits work. Not tested against a real WhatsApp account: the test checks the generated wa.me link.
- Imported backups are cleaned customer by customer (bad rows dropped, counts clamped, duplicate codes removed) and ask before replacing data. Amount, custom stamp count and PIN fields accept Arabic digits.
- No camera scanning. A handheld or Bluetooth scanner reading the Code 39 on the card types into the search box. Browser camera scanning is not reliable across devices, so it is not included.
- The staff PIN is a convenience lock in the browser, not security: anyone with devtools can read localStorage.
