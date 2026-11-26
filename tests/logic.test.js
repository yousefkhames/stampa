const test = require('node:test'), assert = require('node:assert/strict');
const S = require('../js/logic.js');
const mk = () => S.newCustomer('Ali', '010-1234 5678', {}, 1700000000000, () => 0.5);
test('stamps roll into rewards and carry over', () => {
  const c = mk(); assert.equal(S.addStamps(c, 5, 8), 0); assert.equal(c.stamps, 5);
  assert.equal(S.addStamps(c, 4, 8), 1); assert.deepEqual([c.stamps, c.ready, c.totalStamps], [1, 1, 9]);
  assert.equal(S.addStamps(c, 20, 8), 2); assert.deepEqual([c.stamps, c.ready], [5, 3]);
});
test('rejects bad counts', () => { const c = mk(); for (const n of [0, -1, 51, NaN, 'x']) assert.throws(() => S.addStamps(c, n, 8)); });
test('redeem needs a reward and undo restores', () => {
  const c = mk(); assert.throws(() => S.redeem(c));
  S.addStamps(c, 8, 8); S.redeem(c); assert.deepEqual([c.ready, c.redeemed], [0, 1]);
  S.undo(c); assert.deepEqual([c.ready, c.redeemed], [1, 0]); S.undo(c); assert.deepEqual([c.stamps, c.ready, c.totalStamps], [0, 0, 0]); assert.equal(S.undo(c), null);
});
test('spend rule', () => { assert.equal(S.stampsForAmount(95, 30), 3); assert.equal(S.stampsForAmount(20, 30), 0); assert.equal(S.stampsForAmount(50, 0), 0); assert.equal(S.stampsForAmount(1e9, 1), 50); });
test('codes are unique and unambiguous', () => {
  const seen = {}; let x = 12345; const r = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let k = 0; k < 300; k++) { const c = S.genCode(seen, r); assert.match(c, /^[A-HJ-NP-Z2-9]{6}$/); assert.ok(!seen[c]); seen[c] = 1; }
});
test('find by code, phone, name', () => {
  const a = S.newCustomer('Mona Said', '01011112222', {}, 1, () => 0.1), b = S.newCustomer('Omar', '01299998888', { [a.code]: 1 }, 2, (() => { let q = 0.3; return () => (q = (q * 7.7) % 1); })());
  const l = [a, b]; assert.deepEqual(S.find(l, a.code.toLowerCase()), [a]); assert.deepEqual(S.find(l, '0129999'), [b]); assert.deepEqual(S.find(l, 'mona'), [a]); assert.equal(S.find(l, '').length, 2); assert.equal(S.find(l, 'zzz').length, 0);
});
test('settings sanitize', () => {
  const s = S.sanitizeSettings({ shopName: '  ', primary: 'red', accent: '#ABCDEF', goal: 99, lang: 'fr', pin: '12', logo: 'javascript:alert(1)', spendPerStamp: -5 });
  assert.equal(s.shopName, 'Bean & Leaf'); assert.equal(s.primary, '#7a3b1d'); assert.equal(s.accent, '#abcdef'); assert.equal(s.goal, 20); assert.equal(s.lang, 'en'); assert.equal(s.pin, ''); assert.equal(s.logo, ''); assert.equal(s.spendPerStamp, 0);
  assert.deepEqual(S.sanitizeSettings(JSON.parse(JSON.stringify(s))), s); assert.deepEqual(S.sanitizeSettings(null), S.defaultSettings());
});
test('csv escapes and neutralises formulas', () => {
  const c = mk(); c.name = '=HYPERLINK("x"),a'; const out = S.toCSV([c]).split('\n');
  assert.equal(out.length, 2); assert.ok(out[1].includes('"\'=HYPERLINK(""x""),a"'));
});
test('code39 structure', () => {
  const b = S.code39('AB2'); assert.equal(b.length, 5 * 9 + 4); assert.ok(b[0].bar); assert.throws(() => S.code39('a$b%'.replace(/[a-z]/g, '?')));
});
test('snapshot round trip incl. arabic', () => {
  const c = mk(); c.name = 'مريم'; S.addStamps(c, 3, 8); const st = S.defaultSettings(); st.shopName = 'قهوة'; 
  const p = S.parseSnapshot(S.enc(S.cardSnapshot(c, st))); assert.equal(p.name, 'مريم'); assert.equal(p.stamps, 3); assert.equal(p.shop, 'قهوة'); assert.equal(S.parseSnapshot('%%%'), null);
});
test('stats series', () => {
  const now = new Date(2026, 10, 26, 12).getTime(), c = mk(); S.addStamps(c, 2, 8, now); S.addStamps(c, 1, 8, now - 864e5);
  const st = S.stats([c], now, 7); assert.equal(st.series.length, 7); assert.equal(st.today, 2); assert.equal(st.series[5].n, 1); assert.equal(st.stamps, 3);
});

test('Arabic digits, WhatsApp numbers, customer sanitizing', () => {
  assert.equal(S.normPhone('٠١٠٠-١٢٣'), '0100123');
  assert.equal(S.waNumber('01001234567', '20'), '201001234567');
  assert.equal(S.waNumber('+20 100 123 4567', '20'), '201001234567');
  assert.equal(S.waNumber('0020100', '20'), '20100');
  assert.equal(S.toNumber('١٢٫٥'), 12.5); assert.ok(isNaN(S.toNumber('abc')));
  const list = S.sanitizeCustomers([{ id: 'a', code: 'ab12cd', stamps: -4, log: [{ type: 'stamp' }, { type: 'x', before: {} }] }, { id: 'a', code: 'ZZZZZZ' }, { id: 'b', code: 'AB12CD' }, null, 5, { id: 'c' }]);
  assert.equal(list.length, 1); assert.equal(list[0].stamps, 0); assert.deepEqual(list[0].log, []);
});
