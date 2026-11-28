<div align="center">

<img src="assets/yk-logo.svg" width="64" alt="YK">

# stampa

**stampa** · demo / portfolio project

**كارت أختام رقمي** · مشروع تجريبي للعرض

[Live demo](https://yousefkhames.github.io/stampa/) · By Yousef Khames · من تطوير يوسف خميس

<img src="assets/og.png" width="640" alt="stampa preview">

</div>

---

# stampa · ستامبا

A white-label digital stamp card for cafes. The customer keeps a card in their phone browser; the cafe shows a QR code on its own phone or tablet, and scanning it adds a stamp. A full card unlocks a reward that the cafe confirms with a second code. Arabic RTL and English LTR. Static HTML, CSS and JavaScript; no build, account, API, server or payment processor.

<div lang="ar" dir="rtl">بطاقة أختام رقمية للمقاهي. العميل يمسح كود QR من المحل فيُضاف ختم على بطاقته. البطاقة محفوظة في متصفح العميل فقط.</div>

<img src="assets/yk-logo.svg" width="24" height="24" alt=""> **By Yousef Khames · من تطوير يوسف خميس**

## How it works

- **Owner screen** (`#/owner`) issues short-lived codes as QR links. Each code is signed with an ECDSA P-256 private key kept in the owner's browser. The published page only holds the matching public key (in `config.js`), so customers' phones can check a code without any server and nobody can forge one without the private key.
- Each code is valid for 10 minutes and can be used **once per card**. A stamp code adds one stamp. A reward code works only on a full card and takes the stamps back to zero.
- The customer card (`#/`) shows the stamps, history on this device, and card backup and restore.

## Preview locally

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open `http://localhost:8080/` (card) and `#/owner`. In the shipped **demo mode** (`demo: true`, no public key) codes are unsigned, the page says so, and history entries are tagged Demo. Screenshots in `docs/` use demo data only.

## Set up a cafe

1. Publish the repo first so you know the page address (below).
2. Open the **published** owner page on the cafe device. In **Setup**, press **Generate keys**. Copy the public key JSON into `publicKey` in `config.js`. Back up the private key file and keep it private.
3. In `config.js` set `shopId` (short, any text), `stamps` (2 to 20), the reward text, `demo: false`, then commit and publish. For a dry run before publishing, press **Use it for testing on this device** on the owner device.
4. At the counter: press **New stamp code** and show the QR. The customer scans it with their phone camera, which opens the card page and adds the stamp. If scanning is not possible they can paste the link into the card page.
5. Theme: `assets/kit-theme.js`. Keep `assets/yk-logo.svg` and `assets/favicon.svg`.

## Deploy (GitHub Pages)

Create `yousefkhames/stampa`, commit these files to `main`, Settings → Pages → Deploy from a branch → `main` / root. Live at `https://yousefkhames.github.io/stampa/`. QR codes must be issued from the published (https) page, not from localhost.

## Tests

```sh
npm run test:unit  # Node 22+ (uses built-in WebCrypto)
npm run test:e2e   # headless Chrome as google-chrome
npm test
```

## Honest limits and privacy

- **This deters casual cheating only.** A photo of a code can be shared with friends for 10 minutes, and each friend's card accepts it once. A customer can clear or copy their own browser data. The cafe cannot see customers' cards.
- Validity uses the device clock; a wrong clock on the cafe or customer phone makes codes look expired.
- Losing the private key means generating a new one and publishing a new public key; old cards keep their stamps but old unused codes stop working.
- The private key lives in the owner browser's local storage. Anyone with that browser can issue codes. Use a dedicated cafe device.
- The "issued codes" counter on the owner screen counts codes shown, not scans or customers.
- No customer name, phone or account is collected. The card has a random id that never leaves the device.
- No payment, discount or points value is calculated; the reward is just text the cafe honours.
- Contrast of the default theme is checked; no blanket WCAG claim.

## License

MIT, copyright Yousef Khames. See `LICENSE`. Cairo font: SIL OFL. `assets/qrcode.js`: qrcode-generator by Kazuhiko Arase (MIT, `assets/qrcode.LICENSE.txt`).

> Demo / portfolio project. Static GitHub Pages site with fictional sample data, not a certified loyalty or payment system.
