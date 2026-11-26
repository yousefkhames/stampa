/* Stampa core logic: pure functions, no DOM. Works in browser and Node. */
(function (root) {
  'use strict';
  var ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var HEX = /^#[0-9a-fA-F]{6}$/;

  function defaultSettings() {
    return {
      shopName: 'Bean & Leaf', tagline: 'Every 8th coffee is on us',
      logo: '', emoji: 'cup', primary: '#7a3b1d', accent: '#e0a43a', paper: '#f6ecd9',
      goal: 8, reward: 'Free coffee of your choice', currency: 'EGP', spendPerStamp: 0,
      lang: 'en', cc: '20', pin: '', terms: 'One stamp per drink. Card is not transferable.'
    };
  }
  function clamp(n, a, b) { n = Math.round(Number(n)); if (!isFinite(n)) n = a; return Math.min(b, Math.max(a, n)); }
  function str(v, max, d) { return typeof v === 'string' ? v.slice(0, max) : d; }
  function sanitizeSettings(input) {
    var d = defaultSettings(), s = input && typeof input === 'object' ? input : {}, o = {};
    o.shopName = str(s.shopName, 40, d.shopName).trim() || d.shopName;
    o.tagline = str(s.tagline, 80, d.tagline);
    o.logo = typeof s.logo === 'string' && /^data:image\/(png|jpeg|webp|svg\+xml|gif);base64,[A-Za-z0-9+\/=]+$/.test(s.logo) && s.logo.length < 300000 ? s.logo : '';
    o.emoji = str(s.emoji, 8, d.emoji) || d.emoji;
    ['primary', 'accent', 'paper'].forEach(function (k) { o[k] = HEX.test(s[k]) ? s[k].toLowerCase() : d[k]; });
    o.goal = clamp(s.goal == null ? d.goal : s.goal, 3, 20);
    o.reward = str(s.reward, 80, d.reward);
    o.currency = str(s.currency, 8, d.currency);
    o.spendPerStamp = clamp(s.spendPerStamp == null ? 0 : s.spendPerStamp, 0, 100000);
    o.lang = s.lang === 'ar' ? 'ar' : 'en';
    o.cc = normPhone(s.cc == null ? d.cc : s.cc).slice(0, 4);
    o.pin = /^\d{4,8}$/.test(s.pin || '') ? s.pin : '';
    o.terms = str(s.terms, 160, d.terms);
    return o;
  }
  function genCode(existing, rnd) {
    rnd = rnd || Math.random;
    for (var tries = 0; tries < 1000; tries++) {
      var c = ''; for (var i = 0; i < 6; i++) c += ALPHABET[Math.floor(rnd() * ALPHABET.length)];
      if (!existing || !existing[c]) return c;
    }
    throw new Error('no free code');
  }
  /** Arabic-Indic and Persian digits to Latin, so staff can type on an Arabic keyboard. */
  function latin(s) { return String(s == null ? '' : s).replace(/[\u0660-\u0669]/g, function (c) { return c.charCodeAt(0) - 0x0660; }).replace(/[\u06F0-\u06F9]/g, function (c) { return c.charCodeAt(0) - 0x06F0; }); }
  function toNumber(v) { var s = latin(v).trim().replace(/[\u066B,]/g, '.'); return /^\d+(\.\d+)?$|^\.\d+$/.test(s) ? parseFloat(s) : NaN; }
  function normPhone(p) { return latin(p).replace(/[^\d]/g, ''); }
  /** Phone digits for wa.me: drop leading 00, a single local 0 becomes the country code. */
  function waNumber(phone, cc) {
    var d = normPhone(phone); cc = normPhone(cc);
    if (!d) return '';
    if (d.indexOf('00') === 0) return d.slice(2);
    if (d.charAt(0) === '0' && cc) return cc + d.slice(1);
    return d;
  }
  function waLink(phone, cc, text) { var n = waNumber(phone, cc); return 'https://wa.me/' + n + '?text=' + encodeURIComponent(text); }
  function int0(v, max) { var n = Math.floor(Number(v)); return isFinite(n) && n >= 0 ? Math.min(n, max) : 0; }
  /** Clean one imported/stored customer. Returns null when it cannot be repaired. */
  function sanitizeCustomer(c) {
    if (!c || typeof c !== 'object') return null;
    var code = String(c.code == null ? '' : c.code).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    var id = String(c.id == null ? '' : c.id).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
    if (!code || !id) return null;
    var log = (Array.isArray(c.log) ? c.log : []).filter(function (e) { return e && (e.type === 'stamp' || e.type === 'redeem') && e.before && typeof e.before === 'object'; }).slice(-500).map(function (e) {
      var o = { t: Number(e.t) || 0, type: e.type, n: int0(e.n, 50), before: { stamps: int0(e.before.stamps, 1e6), ready: int0(e.before.ready, 1e6), totalStamps: int0(e.before.totalStamps, 1e9), redeemed: int0(e.before.redeemed, 1e9) } };
      if (e.type === 'stamp') { o.earned = int0(e.earned, 50); if (Number(e.amount) > 0) o.amount = Math.min(Number(e.amount), 1e9); }
      return o;
    });
    return { id: id, code: code, name: str(c.name, 40, '').trim(), phone: normPhone(c.phone).slice(0, 15), stamps: int0(c.stamps, 1e6), ready: int0(c.ready, 1e6), totalStamps: int0(c.totalStamps, 1e9), redeemed: int0(c.redeemed, 1e9), createdAt: Number(c.createdAt) || 0, log: log };
  }
  function sanitizeCustomers(list) {
    var seenId = {}, seenCode = {}, out = [];
    (Array.isArray(list) ? list : []).forEach(function (c) { var x = sanitizeCustomer(c); if (!x || seenId[x.id] || seenCode[x.code]) return; seenId[x.id] = seenCode[x.code] = 1; out.push(x); });
    return out;
  }
  function newCustomer(name, phone, existingCodes, now, rnd) {
    return { id: 'c' + (now || Date.now()).toString(36) + Math.floor((rnd || Math.random)() * 1e4).toString(36),
      code: genCode(existingCodes, rnd), name: String(name || '').trim().slice(0, 40), phone: normPhone(phone).slice(0, 15),
      stamps: 0, ready: 0, totalStamps: 0, redeemed: 0, createdAt: now || Date.now(), log: [] };
  }
  function snap(c) { return { stamps: c.stamps, ready: c.ready, totalStamps: c.totalStamps, redeemed: c.redeemed }; }
  function addStamps(c, n, goal, now) {
    n = Math.floor(Number(n));
    if (!(n >= 1 && n <= 50)) throw new Error('bad count');
    var before = snap(c), earned = 0;
    c.stamps += n; c.totalStamps += n;
    while (c.stamps >= goal) { c.stamps -= goal; c.ready++; earned++; }
    c.log.push({ t: now || Date.now(), type: 'stamp', n: n, earned: earned, before: before });
    if (c.log.length > 500) c.log.shift();
    return earned;
  }
  function redeem(c, now) {
    if (c.ready < 1) throw new Error('no reward');
    var before = snap(c); c.ready--; c.redeemed++;
    c.log.push({ t: now || Date.now(), type: 'redeem', n: 1, before: before });
  }
  function undo(c) {
    var e = c.log.pop(); if (!e) return null;
    c.stamps = e.before.stamps; c.ready = e.before.ready; c.totalStamps = e.before.totalStamps; c.redeemed = e.before.redeemed;
    return e;
  }
  function stampsForAmount(amount, per) {
    amount = toNumber(amount); per = Number(per);
    if (!(per > 0) || !(amount > 0)) return 0;
    return Math.min(50, Math.floor(amount / per));
  }
  function find(list, q) {
    q = String(q || '').trim(); if (!q) return list.slice();
    var up = q.toUpperCase(), digits = normPhone(q), lo = q.toLowerCase();
    return list.filter(function (c) {
      return c.code === up || (digits.length >= 3 && c.phone.indexOf(digits) !== -1) || c.name.toLowerCase().indexOf(lo) !== -1 || c.code.indexOf(up) === 0 && up.length >= 2;
    });
  }
  function dayKey(ts) { var d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function stats(list, now, days) {
    var out = { customers: list.length, stamps: 0, redeemed: 0, ready: 0, today: 0, series: [] }, map = {}, i;
    for (i = days - 1; i >= 0; i--) { var k = dayKey(now - i * 864e5); map[k] = 0; out.series.push({ day: k, n: 0 }); }
    list.forEach(function (c) {
      out.stamps += c.totalStamps; out.redeemed += c.redeemed; out.ready += c.ready;
      c.log.forEach(function (e) { if (e.type === 'stamp') { var k = dayKey(e.t); if (k in map) map[k] += e.n; } });
    });
    out.series.forEach(function (p) { p.n = map[p.day]; });
    out.today = out.series.length ? out.series[out.series.length - 1].n : 0;
    return out;
  }
  function csvCell(v) { v = String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function toCSV(list) {
    var rows = [['code', 'name', 'phone', 'stamps', 'rewards_ready', 'total_stamps', 'redeemed', 'created']];
    list.forEach(function (c) { rows.push([c.code, c.name, c.phone, c.stamps, c.ready, c.totalStamps, c.redeemed, new Date(c.createdAt).toISOString()]); });
    return rows.map(function (r) { return r.map(csvCell).join(','); }).join('\n');
  }
  // Code 39: widely supported by handheld scanners. Returns array of {w, bar}.
  var C39 = { '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn',
    A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn', G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn',
    K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn', S: 'nnwnnnwwn', T: 'nnnnwnwwn',
    U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn', Z: 'nwwnwnnnn', '*': 'nwnnwnwnn' };
  function code39(text) {
    var t = '*' + String(text).toUpperCase() + '*', bars = [], i, j;
    for (i = 0; i < t.length; i++) {
      var p = C39[t[i]]; if (!p) throw new Error('unsupported char ' + t[i]);
      for (j = 0; j < 9; j++) bars.push({ w: p[j] === 'w' ? 3 : 1, bar: j % 2 === 0 });
      if (i < t.length - 1) bars.push({ w: 1, bar: false });
    }
    return bars;
  }
  function enc(obj) { return btoa(unescape(encodeURIComponent(JSON.stringify(obj)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function dec(s) { try { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); } catch (e) { return null; } }
  function cardSnapshot(c, settings) {
    return { n: c.name, c: c.code, s: c.stamps, r: c.ready, g: settings.goal, sh: settings.shopName, e: settings.emoji, p: settings.primary, a: settings.accent, pa: settings.paper, rw: settings.reward, l: settings.lang, t: Date.now() };
  }
  function parseSnapshot(s) {
    var o = dec(s); if (!o || typeof o !== 'object') return null;
    var d = defaultSettings();
    return { name: str(o.n, 40, ''), code: str(o.c, 6, '').replace(/[^A-Z0-9]/gi, '').toUpperCase(), stamps: clamp(o.s, 0, 19), ready: clamp(o.r, 0, 999), goal: clamp(o.g || 8, 3, 20),
      shop: str(o.sh, 40, d.shopName), emoji: str(o.e, 8, d.emoji), primary: HEX.test(o.p) ? o.p : d.primary, accent: HEX.test(o.a) ? o.a : d.accent, paper: HEX.test(o.pa) ? o.pa : d.paper,
      reward: str(o.rw, 80, ''), lang: o.l === 'ar' ? 'ar' : 'en', at: Number(o.t) || 0 };
  }
  function sha256hex(text) {
    var subtle = (root.crypto && root.crypto.subtle) || null;
    if (!subtle) return Promise.reject(new Error('no crypto'));
    return subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, '0'); }).join(''); });
  }
  var api = { defaultSettings: defaultSettings, sanitizeSettings: sanitizeSettings, genCode: genCode, newCustomer: newCustomer, addStamps: addStamps, redeem: redeem, undo: undo,
    stampsForAmount: stampsForAmount, find: find, stats: stats, toCSV: toCSV, code39: code39, cardSnapshot: cardSnapshot, parseSnapshot: parseSnapshot, normPhone: normPhone, latin: latin, toNumber: toNumber, waNumber: waNumber, waLink: waLink, sanitizeCustomer: sanitizeCustomer, sanitizeCustomers: sanitizeCustomers, enc: enc, dec: dec, sha256hex: sha256hex, dayKey: dayKey };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Stampa = api;
})(typeof self !== 'undefined' ? self : globalThis);
