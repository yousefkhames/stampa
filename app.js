/* MIT · Copyright (c) 2026 Yousef Khames · stampa UI */
(function () {
  'use strict';
  const { el, t, pick } = Kit, C = StampaCore;
  const A = (p, ...k) => p.append(...k.flat(Infinity).filter((x) => x != null && x !== false));
  const cfg = Object.assign({ shopId: 'demo', stamps: 6, reward: { ar: '', en: '' }, demo: true, publicKey: null }, window.STAMPA_CONFIG);
  cfg.stamps = Math.max(2, Math.min(20, Math.floor(cfg.stamps) || 6));
  const store = Kit.store('stampa', 1, { card: null, owner: { priv: null, pub: null, issued: { s: 0, r: 0 } }, pubOverride: null });
  if (!store.data.card) { store.data.card = C.newCard(Kit.uid('card')); store.save(); }
  const app = document.getElementById('app');
  let result = null, shown = null;
  const route = () => location.hash.replace(/^#\/?/, '') || 'card';
  const field = (label, input) => el('label', { class: 'field' }, el('span', { text: label }), input);
  const pubKey = () => cfg.publicKey || store.data.pubOverride || null;
  const demoMode = () => cfg.demo && !pubKey();
  const hhmm = (ms) => new Date(ms).toLocaleTimeString(Kit.lang === 'ar' ? 'ar-EG' : 'en-GB', { hour: '2-digit', minute: '2-digit' });

  function header(r) {
    const tab = (id, label) => el('a', { class: 'tab' + (r === id ? ' on' : ''), href: '#/' + (id === 'card' ? '' : id), 'aria-current': r === id ? 'page' : null }, label);
    return el('header', { class: 'top noprint' }, el('div', { class: 'brand' }, el('img', { src: 'assets/favicon.svg', width: 28, height: 28, alt: '' }), el('strong', { text: Kit.shopName(t('title')) })),
      el('nav', { class: 'tabs', 'aria-label': 'Main' }, tab('card', t('card')), tab('owner', t('owner'))), el('button', { class: 'btn small', onclick: () => { Kit.setLang(Kit.lang === 'ar' ? 'en' : 'ar', 'stampa'); render(); } }, t('lang')));
  }
  async function redeemToken(text) {
    const m = /#\/s\/([^\s]+)$/.exec(text.trim()), token = m ? m[1] : text.trim();
    const v = await C.verify(token, cfg, pubKey(), Kit.now());
    if (!v.ok) { result = { ok: false, msg: t('r_' + v.error) }; return; }
    const r = C.applyToken(store.data.card, v.payload, cfg.stamps, Kit.now(), v.demo);
    if (!r.ok) { result = { ok: false, msg: t('r_' + r.error) }; return; }
    store.data.card = r.card; store.save(); result = { ok: true, msg: t('r_ok_' + v.payload.k) };
  }

  /* ---------- customer card ---------- */
  function viewCard() {
    const root = el('main', { id: 'main-content', tabindex: '-1' }), card = store.data.card, N = cfg.stamps;
    if (store.blocked) A(root, el('div', { class: 'banner', role: 'alert', text: t('blocked') }), el('button', { class: 'btn danger', onclick: () => { if (confirm(t('confirmReset'))) { store.reset(); location.reload(); } } }, t('resetCard')));
    if (demoMode()) A(root, el('div', { class: 'banner', role: 'note', text: t('demoBanner') }));
    if (result) { A(root, el('div', { class: 'banner ' + (result.ok ? 'okb' : 'errb'), role: 'status', id: 'result', text: result.msg })); }
    A(root, el('h1', { text: Kit.shopName(t('title')) }), el('p', { text: t('rewardIs', { r: pick(cfg.reward) }) }));
    const grid = el('ol', { class: 'stamps', 'aria-label': t('progress', { n: card.stamps, m: N }) });
    for (let i = 0; i < N; i++) A(grid, el('li', { class: 'slot' + (i < card.stamps ? ' on' : ''), 'aria-label': i < card.stamps ? 'stamp' : 'empty' }, i < card.stamps ? '✓' : String(i + 1)));
    A(root, grid, el('p', { class: 'prog', id: 'progress', text: t('progress', { n: card.stamps, m: N }) }));
    if (card.stamps >= N) A(root, el('p', { class: 'banner', id: 'ready', text: t('rewardReady', { r: pick(cfg.reward) }) }));
    A(root, el('p', { text: t('howTo') }));
    const ta = el('input', { id: 'paste', placeholder: t('pasteCode'), 'aria-label': t('pasteCode') });
    A(root, el('div', { class: 'row' }, ta, el('button', { class: 'btn', id: 'apply', onclick: async () => { if (!ta.value.trim()) return; await redeemToken(ta.value); render(); } }, t('apply'))));
    A(root, el('p', { text: t('redeemed', { n: card.redeemed }) }), el('p', { class: 'small', text: t('cardNote') }));
    A(root, el('h2', { text: t('history') })); if (!card.history.length) A(root, el('p', { text: t('noHistory') }));
    card.history.slice().reverse().slice(0, 20).forEach((h) => A(root, el('div', { class: 'row line' }, el('span', { class: 'grow', text: new Date(h.ts).toLocaleString(Kit.lang === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' }) }), el('span', { class: 'badge', text: t('k_' + h.kind) }), h.demo ? el('span', { class: 'badge demo', text: t('demoTag') }) : null)));
    const rs = el('textarea', { id: 'restore', placeholder: t('restorePaste'), 'aria-label': t('restorePaste') });
    A(root, el('div', { class: 'card' }, el('div', { class: 'row' }, el('button', { class: 'btn', id: 'backup', onclick: async () => { try { await navigator.clipboard.writeText(JSON.stringify({ kit: 'stampa', v: 1, card })); Kit.toast(t('copied')); } catch (e) { rs.value = JSON.stringify({ kit: 'stampa', v: 1, card }); } } }, t('backup')),
      el('button', { class: 'btn', id: 'do-restore', onclick: () => { try { const o = JSON.parse(rs.value); const c = o.card; if (o.kit !== 'stampa' || o.v !== 1 || !c || typeof c.id !== 'string' || !Number.isInteger(c.stamps) || c.stamps < 0 || c.stamps > 20 || !Array.isArray(c.used) || !Array.isArray(c.history)) throw new Error('bad'); store.data.card = { id: c.id, stamps: c.stamps, used: c.used.map(String).slice(-200), redeemed: Math.max(0, c.redeemed | 0), history: c.history.slice(-200) }; store.save(); Kit.toast(t('restored')); render(); } catch (e) { Kit.toast(t('restoreFail')); } } }, t('restore')),
      el('button', { class: 'btn danger', onclick: () => { if (confirm(t('confirmReset'))) { store.data.card = C.newCard(Kit.uid('card')); store.save(); render(); } } }, t('resetCard'))), rs));
    return root;
  }

  /* ---------- owner ---------- */
  function viewOwner() {
    const root = el('main', { id: 'main-content', tabindex: '-1' }), o = store.data.owner, out = el('div', { class: 'qrcard' });
    A(root, el('h1', { text: t('ownerTitle') }), el('p', {}, t('mode') + ': ', el('strong', { id: 'mode', text: demoMode() ? t('modeDemo') : t('modeLive') })));
    if (!cfg.demo && !cfg.publicKey) A(root, el('p', { class: 'banner', role: 'alert', text: t('needKeyLive') }));
    if (/^(localhost|127\.|192\.168\.)/.test(location.hostname) || location.protocol === 'file:') A(root, el('p', { class: 'banner', role: 'note', text: t('localLink') }));
    A(root, el('p', { class: 'small', text: t('limits') }));
    const issue = async (kind) => {
      let token; const p = C.payload(kind, cfg.shopId, Kit.now());
      if (demoMode()) token = C.unsigned(p); else { if (!o.priv) return Kit.toast(t('keyNeeded')); token = await C.sign(o.priv, p); }
      o.issued[kind] = (o.issued[kind] || 0) + 1; store.save();
      const url = location.href.split('#')[0] + '#/s/' + token, box = el('div', { class: 'qrbox' }); box.innerHTML = Kit.qrSvg(url);
      out.replaceChildren(); A(out, el('div', { class: 'tcard' }, el('h2', { text: t('codeFor', { k: t('k_' + kind), t: hhmm(Kit.now() + 10 * 60000) }) }), box, el('p', { text: t('scanThis' ) })), el('input', { id: 'link', readonly: true, value: url, 'aria-label': 'link', dir: 'ltr' }),
        el('button', { class: 'btn', onclick: async () => { try { await navigator.clipboard.writeText(url); Kit.toast(t('copied')); } catch (e) { document.getElementById('link').select(); } } }, t('copyLink')));
      document.getElementById('issued').textContent = t('issued', { s: o.issued.s, r: o.issued.r });
    };
    A(root, el('div', { class: 'row' }, el('button', { class: 'btn primary', id: 'new-stamp', onclick: () => issue('s') }, t('newStamp')), el('button', { class: 'btn', id: 'new-reward', onclick: () => issue('r') }, t('newReward'))), out, el('p', { class: 'small', id: 'issued', text: t('issued', { s: o.issued.s || 0, r: o.issued.r || 0 }) }));
    const pubBox = el('textarea', { id: 'pubjson', readonly: true, rows: 5, dir: 'ltr' }, o.pub ? JSON.stringify(o.pub) : '');
    const imp = el('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async (e) => { const f = e.target.files[0]; if (!f) return; try { const j = JSON.parse(await Kit.readFile(f)); if (j.kit !== 'stampa-key' || !j.priv || !j.pub) throw new Error('bad'); o.priv = j.priv; o.pub = j.pub; store.save(); render(); } catch (x) { Kit.toast(t('restoreFail')); } } });
    A(root, el('section', { class: 'card' }, el('h2', { text: t('setup') }), el('p', { text: t('setupHelp') }),
      el('div', { class: 'row' }, el('button', { class: 'btn primary', id: 'gen', onclick: async () => { if (o.priv && !confirm(t('confirmGen'))) return; const k = await C.genKeys(); o.priv = k.privateKey; o.pub = k.publicKey; store.data.pubOverride = null; store.save(); render(); } }, t('genKeys')),
        o.priv ? el('button', { class: 'btn', onclick: () => Kit.download('stampa-private-key.json', JSON.stringify({ kit: 'stampa-key', priv: o.priv, pub: o.pub }, null, 2), 'application/json') }, t('exportPriv')) : null, el('button', { class: 'btn', onclick: () => imp.click() }, t('importPriv')), imp),
      o.priv ? el('div', {}, field(t('pubKey'), pubBox), el('button', { class: 'btn', id: 'use-test', onclick: () => { store.data.pubOverride = o.pub; store.save(); render(); } }, t('useTest')), store.data.pubOverride ? el('p', { class: 'small', text: t('testOn') }) : null) : el('p', { text: t('noPriv') }), el('p', { class: 'small', text: t('privWarn') })));
    return root;
  }

  async function render() {
    const r = route(); Kit.applyTheme(); document.title = 'stampa | ستامبا'; let tab = r === 'owner' ? 'owner' : 'card';
    if (/^s\//.test(r)) { await redeemToken(r.slice(2)); history.replaceState(null, '', location.href.split('#')[0] + '#/'); }
    const view = tab === 'owner' ? viewOwner() : viewCard(); app.replaceChildren(header(tab), el('div', { class: 'wrap' }, view), Kit.footer()); document.body.dataset.ready = '1'; if (tab === 'owner') result = null;
    if (tab === 'card' && result) setTimeout(() => { result = null; }, 0);
  }
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  Kit.initLang('stampa'); render();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
