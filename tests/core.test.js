const test = require('node:test'), assert = require('node:assert/strict');
const S = require('../core.js'); const cfg = { shopId: 'x', demo: false }; const NOW = 1_800_000_000_000;
test('signed code verifies with the right public key only', async () => {
  const k = await S.genKeys(), other = await S.genKeys(); const tok = await S.sign(k.privateKey, S.payload('s', 'x', NOW));
  assert.equal((await S.verify(tok, cfg, k.publicKey, NOW)).ok, true); assert.equal((await S.verify(tok, cfg, other.publicKey, NOW)).error, 'signature'); assert.equal((await S.verify(tok, cfg, null, NOW)).error, 'nokey');
});
test('tampered payload or signature is rejected', async () => {
  const k = await S.genKeys(); const tok = await S.sign(k.privateKey, S.payload('s', 'x', NOW)); const [b, s] = tok.split('.');
  const forged = S.b64u.enc(new TextEncoder().encode(JSON.stringify(Object.assign(S.parse(tok).p, { k: 'r' })))) + '.' + s; assert.equal((await S.verify(forged, cfg, k.publicKey, NOW)).error, 'signature');
  assert.equal((await S.verify(b + '.' + s.slice(0, -4) + 'AAAA', cfg, k.publicKey, NOW)).ok, false); assert.equal((await S.verify('junk', cfg, k.publicKey, NOW)).error, 'format');
});
test('expiry window and wrong shop', async () => {
  const k = await S.genKeys(); const tok = await S.sign(k.privateKey, S.payload('s', 'x', NOW));
  assert.equal((await S.verify(tok, cfg, k.publicKey, NOW + 9 * 60000)).ok, true); assert.equal((await S.verify(tok, cfg, k.publicKey, NOW + 11 * 60000)).error, 'expired'); assert.equal((await S.verify(tok, cfg, k.publicKey, NOW - 5 * 60000)).error, 'expired');
  assert.equal((await S.verify(tok, { shopId: 'y', demo: false }, k.publicKey, NOW)).error, 'shop');
});
test('demo (unsigned) codes work only in demo mode without a key', async () => {
  const tok = S.unsigned(S.payload('s', 'demo', NOW)); assert.equal((await S.verify(tok, { shopId: 'demo', demo: true }, null, NOW)).demo, true);
  assert.equal((await S.verify(tok, { shopId: 'demo', demo: false }, null, NOW)).error, 'unsigned'); const k = await S.genKeys(); assert.equal((await S.verify(tok, { shopId: 'demo', demo: true }, k.publicKey, NOW)).error, 'unsigned');
});
test('stamps add once per nonce, stop when full, reward needs a full card and resets', () => {
  let c = S.newCard('c'); const need = 3, mk = (k, n) => ({ k, n: String(n) });
  for (let i = 0; i < 3; i++) { const r = S.applyToken(c, mk('s', i), need, 1); assert.ok(r.ok); c = r.card; }
  assert.equal(S.applyToken(c, mk('s', 0), need, 1).error, 'dup'); assert.equal(S.applyToken(c, mk('s', 9), need, 1).error, 'full');
  const rr = S.applyToken(c, mk('r', 20), need, 2); assert.ok(rr.ok); assert.equal(rr.card.stamps, 0); assert.equal(rr.card.redeemed, 1);
  assert.equal(S.applyToken(rr.card, mk('r', 21), need, 3).error, 'notfull'); assert.equal(S.applyToken(rr.card, mk('r', 20), need, 3).error, 'dup');
});
test('applyToken does not mutate the input card', () => { const c = S.newCard('c'); S.applyToken(c, { k: 's', n: 'a' }, 3, 1); assert.equal(c.stamps, 0); assert.equal(c.used.length, 0); });
test('token fits comfortably in a QR link', async () => { const k = await S.genKeys(); const tok = await S.sign(k.privateKey, S.payload('s', 'my-cafe', NOW)); assert.ok(tok.length < 260); });
test('shipped config is demo, no key, sane stamp count', () => { const c = new Function('window', require('fs').readFileSync(require('path').join(__dirname, '../config.js'), 'utf8') + ';return window.STAMPA_CONFIG')({}); assert.equal(c.demo, true); assert.equal(c.publicKey, null); assert.ok(c.stamps >= 2 && c.stamps <= 20); });
