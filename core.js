/* MIT · Copyright (c) 2026 Yousef Khames · stampa core: signed stamp codes (ECDSA P-256) and card logic (browser and Node). */
(function (root) {
  'use strict';
  const subtle = () => (root.crypto && root.crypto.subtle) || null;
  const b64u = {
    enc: (bytes) => { let s = ''; bytes.forEach((b) => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
    dec: (str) => { const p = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4); return Uint8Array.from(atob(p), (c) => c.charCodeAt(0)); }
  };
  const te = new TextEncoder(), td = new TextDecoder();
  const ALGO = { name: 'ECDSA', namedCurve: 'P-256' }, SIGN = { name: 'ECDSA', hash: 'SHA-256' };
  async function genKeys() { const k = await subtle().generateKey(ALGO, true, ['sign', 'verify']); return { publicKey: await subtle().exportKey('jwk', k.publicKey), privateKey: await subtle().exportKey('jwk', k.privateKey) }; }
  const nonce = () => b64u.enc(root.crypto.getRandomValues(new Uint8Array(8)));
  const minute = (ms) => Math.floor(ms / 60000);
  function payload(kind, shopId, nowMs) { return { v: 1, k: kind === 'r' ? 'r' : 's', n: nonce(), t: minute(nowMs), sh: String(shopId || '').slice(0, 24) }; }
  async function sign(privJwk, p) {
    const key = await subtle().importKey('jwk', privJwk, ALGO, false, ['sign']), body = b64u.enc(te.encode(JSON.stringify(p)));
    const sig = new Uint8Array(await subtle().sign(SIGN, key, te.encode(body))); return body + '.' + b64u.enc(sig);
  }
  const unsigned = (p) => b64u.enc(te.encode(JSON.stringify(p))) + '.demo';
  function parse(token) {
    const m = /^([A-Za-z0-9_-]{10,400})\.([A-Za-z0-9_-]{2,200})$/.exec(String(token || '').trim()); if (!m) return null;
    try { const p = JSON.parse(td.decode(b64u.dec(m[1]))); if (!p || p.v !== 1 || !['s', 'r'].includes(p.k) || typeof p.n !== 'string' || !Number.isFinite(p.t) || typeof p.sh !== 'string') return null; return { p, body: m[1], sig: m[2] }; } catch (e) { return null; }
  }
  const MAX_AGE = 10;
  async function verify(token, cfg, pubJwk, nowMs) {
    const x = parse(token); if (!x) return { ok: false, error: 'format' };
    if (x.p.sh !== cfg.shopId) return { ok: false, error: 'shop' };
    const age = minute(nowMs) - x.p.t; if (age > MAX_AGE || age < -2) return { ok: false, error: 'expired' };
    if (x.sig === 'demo') return cfg.demo && !pubJwk ? { ok: true, payload: x.p, demo: true } : { ok: false, error: 'unsigned' };
    if (!pubJwk) return { ok: false, error: 'nokey' };
    try { const key = await subtle().importKey('jwk', pubJwk, ALGO, false, ['verify']); const good = await subtle().verify(SIGN, key, b64u.dec(x.sig), te.encode(x.body)); return good ? { ok: true, payload: x.p, demo: false } : { ok: false, error: 'signature' }; } catch (e) { return { ok: false, error: 'signature' }; }
  }
  /* card: { id, stamps: n, used: [nonce...], redeemed: n, history: [{ts,kind,demo}] } */
  const newCard = (id) => ({ id, stamps: 0, used: [], redeemed: 0, history: [] });
  function applyToken(card, p, need, nowMs, demo) {
    if (card.used.includes(p.n)) return { ok: false, error: 'dup', card };
    const c = JSON.parse(JSON.stringify(card));
    if (p.k === 's') { if (c.stamps >= need) return { ok: false, error: 'full', card }; c.stamps++; }
    else { if (c.stamps < need) return { ok: false, error: 'notfull', card }; c.stamps -= need; c.redeemed++; }
    c.used = c.used.concat([p.n]).slice(-200); c.history = c.history.concat([{ ts: nowMs, kind: p.k, demo: !!demo }]).slice(-200);
    return { ok: true, card: c };
  }
  const api = { b64u, genKeys, payload, sign, unsigned, parse, verify, newCard, applyToken, MAX_AGE };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.StampaCore = api;
})(globalThis);
