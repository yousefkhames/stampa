(function () {
  'use strict';
  var S = window.Stampa, KEY = 'stampa.v1';
  var state = load(), $app = document.getElementById('app'), $toast = document.getElementById('toast'), $dlg = document.getElementById('dlg');
  var unlocked = false, query = '', toastTimer;
  var ICONS = {
    cup: '<path d="M5 9h11v5a5 5 0 01-5 5H10a5 5 0 01-5-5V9zM16 10h2a2.500 2.500 0 010 5h-2M8 3v3M12 3v3"/>',
    orange: '<circle cx="12" cy="13" r="7.500"/><path d="M12 5.500c0-2 1-3 3-3.500M12 13V6M12 13l5-4M12 13l-5-4M12 13l5 4M12 13l-5 4"/>',
    glass: '<path d="M6 4h12l-1.500 16h-9L6 4zM7 10h10M14 4l2-3"/>',
    cake: '<path d="M4 20h16v-6H4v6zM6 14v-3h12v3M12 11V7M12 4v1"/>',
    berry: '<path d="M12 21c-5 0-7-4-6-8 1-3 3-4 6-4s5 1 6 4c1 4-1 8-6 8zM9 6c1 1 2 2 3 3M15 6c-1 1-2 2-3 3M10 13v.1M14 13v.1M12 16v.1"/>',
    leaf: '<path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15zM5 19l8-8"/>',
    donut: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.500"/><path d="M7 8l1.500 1M16 7l-1 1.500M17 14l-1.500-.5M8 16l1-1.500"/>',
    star: '<path d="M12 3l2.700 5.500 6 .9-4.400 4.200 1 6L12 16.800 6.700 19.600l1-6L3.300 9.400l6-.9L12 3z"/>',
    gift: '<path d="M4 11h16v9H4v-9zM3 7h18v4H3V7zM12 7v13M12 7c-3 0-5-1-4-3 1.500-2 4 1 4 3zM12 7c3 0 5-1 4-3-1.500-2-4 1-4 3z"/>'
  };
  function icon(k, cls) { return ICONS[k] ? '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[k] + '</svg>' : '<span>' + esc(k) + '</span>'; }
  var EMOJIS = ['cup', 'orange', 'glass', 'cake', 'berry', 'leaf', 'donut', 'star'];
  var PALETTES = [
    { n: 'Roast', p: '#7a3b1d', a: '#e0a43a', pa: '#f6ecd9' }, { n: 'Citrus', p: '#c2410c', a: '#65a30d', pa: '#fff4dc' },
    { n: 'Mint', p: '#0f5e4d', a: '#f2a65a', pa: '#eaf4ec' }, { n: 'Berry', p: '#8b1d4f', a: '#f4b942', pa: '#fbeaf0' },
    { n: 'Ink', p: '#1f2a44', a: '#e4572e', pa: '#eef0f4' }
  ];

  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY));
      if (o && Array.isArray(o.customers)) return { settings: S.sanitizeSettings(o.settings), customers: S.sanitizeCustomers(o.customers), pinHash: typeof o.pinHash === 'string' ? o.pinHash : '' };
    } catch (e) { }
    return { settings: S.defaultSettings(), customers: [], pinHash: '' };
  }
  function validCustomer(c) { return c && typeof c.id === 'string' && typeof c.code === 'string' && Array.isArray(c.log) && isFinite(c.stamps) && isFinite(c.ready); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast('Storage full or blocked'); } }
  function t(k, v) {
    var s = (I18N[state.settings.lang] || I18N.en)[k] || I18N.en[k] || k;
    if (v) Object.keys(v).forEach(function (x) { s = s.split('{' + x + '}').join(v[x]); });
    return s;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m) { $toast.textContent = m; $toast.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { $toast.classList.remove('on'); }, 2200); }
  function fmtDate(ts) { return new Date(ts).toLocaleString(state.settings.lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }); }
  function applyTheme(s, lang) {
    var r = document.documentElement; s = s || state.settings; lang = lang || s.lang;
    r.style.setProperty('--ink', s.primary); r.style.setProperty('--accent', s.accent); r.style.setProperty('--paper', s.paper);
    r.lang = lang; r.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = s.shopName + ' · Stampa';
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = s.primary;
  }
  function route() { var h = location.hash.replace(/^#/, '') || '/'; var q = h.indexOf('?'); return { path: q < 0 ? h : h.slice(0, q), qs: q < 0 ? '' : h.slice(q + 1) }; }
  function byId(id) { return state.customers.filter(function (c) { return c.id === id; })[0]; }
  function existingCodes() { var m = {}; state.customers.forEach(function (c) { m[c.code] = 1; }); return m; }
  function normalizeAll() { var g = state.settings.goal; state.customers.forEach(function (c) { while (c.stamps >= g) { c.stamps -= g; c.ready++; } }); }
  function stampMark(s) { return s.logo ? '<img src="' + s.logo + '" alt="">' : '<span>' + esc(s.emoji) + '</span>'; }
  function logoBadge(s) { return s.logo ? '<img class="logo" src="' + s.logo + '" alt="">' : '<span class="logo glyph">' + icon(s.emoji) + '</span>'; }

  /* ---------- card ticket ---------- */
  function ticket(o) {
    // o: {shop, tagline, name, code, stamps, ready, goal, logo, emoji, reward, fresh}
    var cells = '';
    for (var i = 0; i < o.goal; i++) {
      var last = i === o.goal - 1, on = i < o.stamps, rot = ((i * 37) % 13) - 6;
      var fresh = o.fresh && on && i >= o.stamps - o.fresh ? ' fresh' : '';
      cells += '<div class="cell' + (on ? ' on' : '') + (last ? ' gift' : '') + fresh + '" style="--rot:' + rot + 'deg">' +
        (on ? '<div class="mark">' + (o.logo ? '<img src="' + o.logo + '" alt="">' : icon(o.emoji)) + '</div>' :
          '<div class="num">' + (last ? icon('gift') : i + 1) + '</div>') + '</div>';
    }
    return '<div class="ticket" data-testid="ticket"><div class="t-head">' + (o.logo ? '<img class="logo" src="' + o.logo + '" alt="">' : '<span class="logo glyph">' + icon(o.emoji) + '</span>') +
      '<div><b class="t-shop">' + esc(o.shop) + '</b><small>' + esc(o.tagline || '') + '</small></div></div>' +
      '<div class="t-who"><span>' + esc(o.name || '') + '</span><span class="code">' + esc(o.code || '') + '</span></div>' +
      '<div class="grid" style="--cols:' + (o.goal > 10 ? 5 : o.goal % 4 === 0 || o.goal === 8 ? 4 : o.goal % 5 === 0 ? 5 : o.goal % 3 === 0 ? 3 : 4) + '">' + cells + '</div>' +
      '<div class="t-foot"><span class="prog" data-testid="progress">' + t('stampsOf', { a: o.stamps, b: o.goal }) + '</span>' +
      (o.ready ? '<span class="ready" data-testid="ready">' + (o.ready === 1 ? t('rewardReady', { n: 1 }) : t('rewardsReady', { n: o.ready })) + '</span>' : '<span class="rw">' + esc(o.reward) + '</span>') + '</div></div>';
  }
  function barcode(code) {
    var bars = S.code39(code), x = 10, svg = '', total = bars.reduce(function (a, b) { return a + b.w; }, 0) + 20;
    bars.forEach(function (b) { if (b.bar) svg += '<rect x="' + x + '" y="0" width="' + b.w + '" height="60"/>'; x += b.w; });
    return '<svg class="barcode" viewBox="0 0 ' + total + ' 60" preserveAspectRatio="none" role="img" aria-label="Code 39 barcode">' + svg + '</svg>';
  }

  /* ---------- shell ---------- */
  function shell(body, active) {
    var s = state.settings, nav = [['/', 'counter', 'M4 7h16M4 12h16M4 17h10'], ['/customers', 'customers', 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0'], ['/insights', 'insights', 'M5 20V10M12 20V4M19 20v-7'], ['/settings', 'settings', 'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-1-3-2 .5-1.5-1.5.5-2-3-1-1 2h-2l-1-2-3 1 .5 2L6 8.500 4 8l-1 3 2 1v1l-2 1 1 3 2-.5L7.500 18l-.5 2 3 1 1-2h2l1 2 3-1-.5-2 1.500-1.500 2 .5 1-3-2-1z']];
    return '<header class="top">' + logoBadge(s) + '<div class="brand"><b>' + esc(s.shopName) + '</b><small>' + esc(s.tagline) + '</small></div>' +
      '<button class="icon" data-act="lang" aria-label="Language" data-testid="lang">' + (s.lang === 'ar' ? 'EN' : 'ع') + '</button>' +
      (state.pinHash ? '<button class="icon" data-act="lock" aria-label="' + t('lock') + '" data-testid="lock">'+'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>'+'</button>' : '') + '</header>' +
      '<main>' + body + '</main><nav class="tabs">' + nav.map(function (n) {
        return '<a href="#' + n[0] + '" class="' + (active === n[0] ? 'on' : '') + '" data-testid="nav-' + n[1] + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + n[2] + '"/></svg><span>' + t(n[1]) + '</span></a>';
      }).join('') + '</nav>';
  }
  function custRow(c) {
    var g = state.settings.goal, pct = Math.round(c.stamps / g * 100);
    return '<a class="row" href="#/c/' + c.id + '" data-testid="row"><span class="av">' + esc((c.name || '?').trim().charAt(0).toUpperCase()) + '</span><span class="rn"><b>' + esc(c.name || c.code) + '</b><small>' + esc(c.code) + (c.phone ? ' · ' + esc(c.phone) : '') + '</small></span>' +
      '<span class="rp">' + (c.ready ? '<i class="pill">' + icon('gift') + c.ready + '</i>' : '') + '<span class="bar"><i style="width:' + pct + '%"></i></span><small>' + c.stamps + '/' + g + '</small></span></a>';
  }

  /* ---------- views ---------- */
  function viewCounter() {
    var res = query.trim() ? S.find(state.customers, query) : [], h = '';
    h += '<section class="hero"><label for="q">' + t('find') + '</label><div class="searchbox"><input id="q" data-testid="search" autocomplete="off" autocapitalize="characters" placeholder="' + t('findPh') + '" value="' + esc(query) + '"><button class="btn ghost" data-act="new" data-testid="new-btn">+ ' + t('newCustomer') + '</button></div></section>';
    if (query.trim()) {
      h += '<section class="list" data-testid="results">' + (res.length ? res.map(function (c) { return '<div class="qrow">' + custRow(c) + '<button class="btn gold" data-act="qstamp" data-id="' + c.id + '" data-testid="quick-stamp">+1</button></div>'; }).join('') : '<p class="empty">' + t('noMatch') + '</p>') + '</section>';
    } else {
      var feed = [];
      state.customers.forEach(function (c) { c.log.forEach(function (e) { feed.push({ c: c, e: e }); }); });
      feed.sort(function (a, b) { return b.e.t - a.e.t; });
      h += '<h2>' + t('recent') + '</h2>';
      h += feed.length ? '<section class="feed">' + feed.slice(0, 8).map(function (f) { return '<a href="#/c/' + f.c.id + '"><b>' + esc(f.c.name || f.c.code) + '</b><span>' + logText(f.e) + '</span><time>' + fmtDate(f.e.t) + '</time></a>'; }).join('') + '</section>' : '<p class="empty">' + t('nothingYet') + '</p>';
    }
    return shell(h, '/');
  }
  function logText(e) { return e.type === 'redeem' ? t('hRedeem') : e.earned ? t('hStampEarn', { n: e.n }) : t('hStamp', { n: e.n }); }
  function viewCustomers() {
    var list = state.customers.slice().sort(function (a, b) { return (b.ready - a.ready) || (a.name || '').localeCompare(b.name || ''); });
    return shell('<div class="bar-h"><h2>' + t('customers') + ' <small>' + list.length + '</small></h2><button class="btn" data-act="new" data-testid="new-btn">+ ' + t('newCustomer') + '</button></div><section class="list" data-testid="all">' + (list.length ? list.map(custRow).join('') : '<p class="empty">' + t('nothingYet') + '</p>') + '</section>', '/customers');
  }
  var freshN = 0;
  function viewCustomer(id) {
    var c = byId(id); if (!c) { location.hash = '#/customers'; return ''; }
    var s = state.settings, canAmt = s.spendPerStamp > 0, h = '<a class="back" href="#/customers">←  ' + t('customers') + '</a>';
    h += ticket({ shop: s.shopName, tagline: s.tagline, name: c.name, code: c.code, stamps: c.stamps, ready: c.ready, goal: s.goal, logo: s.logo, emoji: s.emoji, reward: s.reward, fresh: freshN });
    freshN = 0;
    h += '<section class="actions"><button class="btn big" data-act="stamp" data-n="1" data-testid="stamp1">' + t('stamp') + '</button><button class="btn" data-act="stamp" data-n="2" data-testid="stamp2">' + t('stampN', { n: 2 }) + '</button><button class="btn" data-act="stamp" data-n="3" data-testid="stamp3">' + t('stampN', { n: 3 }) + '</button></section>';
    h += '<section class="custom"><label>' + t('customN') + '</label><input type="text" id="cn" inputmode="numeric" maxlength="2" placeholder="4" data-testid="custom-n"><button class="btn ghost" data-act="stamp-custom" data-testid="custom-go">' + t('stamp') + '</button></section>';
    if (canAmt) h += '<section class="custom"><label>' + t('amountSpent', { c: esc(s.currency) }) + '</label><input type="text" id="amt" inputmode="decimal" placeholder="' + (s.spendPerStamp * 3) + '" data-testid="amount"><output id="amtout" data-testid="amount-out">' + t('stampsFromAmount', { n: 0 }) + '</output><button class="btn ghost" data-act="stamp-amount" data-testid="amount-go">' + t('stampAmount') + '</button></section>';
    h += '<section class="actions two"><button class="btn gold" data-act="redeem" data-testid="redeem"' + (c.ready ? '' : ' disabled') + '>' + icon('gift') + t('redeem') + '</button><button class="btn ghost" data-act="undo" data-testid="undo"' + (c.log.length ? '' : ' disabled') + '>↶ ' + t('undo') + '</button></section>';
    h += '<section class="actions two"><button class="btn ghost" data-act="show" data-testid="show-code">▦ ' + t('showCode') + '</button><button class="btn ghost" data-act="share" data-testid="share">🔗 ' + t('shareCard') + '</button>' + (c.phone ? '<button class="btn ghost" data-act="wa" data-testid="wa">💬 ' + t('sendWa') + '</button>' : '') + '<button class="btn ghost" data-act="print">🖨 ' + t('print') + '</button><button class="btn danger" data-act="del" data-testid="delete">' + t('del') + '</button></section>';
    h += '<h2>' + t('history') + '</h2><section class="feed" data-testid="history">' + (c.log.length ? c.log.slice().reverse().slice(0, 30).map(function (e) { return '<div><b>' + logText(e) + '</b>' + (e.amount ? '<span>' + e.amount + ' ' + esc(s.currency) + '</span>' : '') + '<time>' + fmtDate(e.t) + '</time></div>'; }).join('') : '<p class="empty">' + t('noHistory') + '</p>') + '</section>';
    return shell(h, '/customers');
  }
  function viewInsights() {
    var st = S.stats(state.customers, Date.now(), 14), s = state.settings, sales = 0, max = Math.max.apply(null, st.series.map(function (p) { return p.n; }).concat([1]));
    state.customers.forEach(function (c) { c.log.forEach(function (e) { if (e.amount) sales += e.amount; }); });
    var h = '<h2>' + t('insights') + '</h2><section class="kpis">' +
      [[st.customers, 'totalCustomers'], [st.stamps, 'totalStamps'], [st.today, 'today'], [st.redeemed, 'rewardsRedeemed'], [st.ready, 'open']].map(function (k) { return '<div class="kpi"><b data-testid="kpi-' + k[1] + '">' + k[0] + '</b><span>' + t(k[1]) + '</span></div>'; }).join('') +
      (sales ? '<div class="kpi"><b>' + sales + ' <small>' + esc(s.currency) + '</small></b><span>' + t('sales') + '</span></div>' : '') + '</section>';
    h += '<h2>' + t('last14') + '</h2><section class="chart" data-testid="chart">' + st.series.map(function (p) { return '<div title="' + p.day + ': ' + p.n + '"><i style="height:' + Math.round(p.n / max * 100) + '%"></i><span>' + p.day.slice(8) + '</span></div>'; }).join('') + '</section>';
    var top = state.customers.slice().sort(function (a, b) { return b.totalStamps - a.totalStamps; }).filter(function (c) { return c.totalStamps > 0; }).slice(0, 5);
    h += '<h2>' + t('top') + '</h2><section class="list">' + (top.length ? top.map(custRow).join('') : '<p class="empty">' + t('nothingYet') + '</p>') + '</section>';
    return shell(h, '/insights');
  }
  function viewSettings() {
    var s = state.settings;
    var h = '<h2>' + t('settings') + '</h2><section class="preview"><small>' + t('preview') + '</small><div id="pv">' + previewTicket() + '</div></section>';
    h += '<form class="form" id="sf" onsubmit="return false"><fieldset><legend>' + t('brand') + '</legend>' +
      field('shopName', t('shopName'), s.shopName, 'text', 40) + field('tagline', t('tagline'), s.tagline, 'text', 80) +
      '<div class="fld"><label>' + t('logo') + '</label><div class="logo-row">' + logoBadge(s) + '<label class="btn ghost file">' + t('uploadLogo') + '<input type="file" accept="image/*" id="logofile" data-testid="logo-file"></label>' + (s.logo ? '<button class="btn ghost" data-act="rmlogo" type="button">' + t('removeLogo') + '</button>' : '') + '</div></div>' +
      '<div class="fld"><label>' + t('stampIcon') + '</label><div class="emojis">' + EMOJIS.map(function (e) { return '<button type="button" class="em' + (s.emoji === e ? ' on' : '') + '" data-act="emoji" data-e="' + e + '">' + icon(e) + '</button>'; }).join('') + '</div><input id="f-emoji" data-k="emoji" data-testid="f-emoji" maxlength="8" placeholder="emoji / text" value="' + (ICONS[s.emoji] ? '' : esc(s.emoji)) + '" style="margin-top:8px"></div></div>' +
      '<div class="fld"><label>' + t('presets') + '</label><div class="pals">' + PALETTES.map(function (p, i) { return '<button type="button" class="pal" data-act="pal" data-i="' + i + '" style="background:linear-gradient(135deg,' + p.p + ' 50%,' + p.a + ' 50%)" aria-label="' + p.n + '"></button>'; }).join('') + '</div></div>' +
      '<div class="colors">' + color('primary', t('cPrimary'), s.primary) + color('accent', t('cAccent'), s.accent) + color('paper', t('cPaper'), s.paper) + '</div></fieldset>' +
      '<fieldset><legend>' + t('program') + '</legend>' + field('goal', t('goal'), s.goal, 'number', 0, 'min=3 max=20') + field('reward', t('reward'), s.reward, 'text', 80) + field('currency', t('currency'), s.currency, 'text', 8) + field('cc', t('cc'), s.cc, 'text', 4, 'inputmode=numeric') + field('spendPerStamp', t('spend'), s.spendPerStamp, 'number', 0, 'min=0') + field('terms', t('terms'), s.terms, 'text', 160) +
      '<div class="fld"><label>' + t('language') + '</label><div class="seg"><button type="button" data-act="setlang" data-l="en" class="' + (s.lang === 'en' ? 'on' : '') + '" data-testid="lang-en">English</button><button type="button" data-act="setlang" data-l="ar" class="' + (s.lang === 'ar' ? 'on' : '') + '" data-testid="lang-ar">العربية</button></div></div></fieldset>' +
      '<fieldset><legend>' + t('sec') + '</legend><p class="hint">' + t('pinHelp') + '</p><div class="pin-row"><input id="pin" inputmode="numeric" maxlength="8" placeholder="' + t('pinPh') + '" data-testid="pin-input"><button type="button" class="btn" data-act="setpin" data-testid="pin-set">' + t('setPin') + '</button>' + (state.pinHash ? '<button type="button" class="btn ghost" data-act="rmpin" data-testid="pin-remove">' + t('removePin') + '</button>' : '') + '</div></fieldset>' +
      '<fieldset><legend>' + t('data') + '</legend><p class="hint">' + t('dataNote') + '</p><div class="actions two">' +
      '<button type="button" class="btn ghost" data-act="exp-brand" data-testid="export-brand">⬇ ' + t('exportBrand') + '</button><label class="btn ghost file">⬆ ' + t('importBrand') + '<input type="file" accept=".json,application/json" id="impbrand" data-testid="import-brand"></label>' +
      '<button type="button" class="btn ghost" data-act="exp-data" data-testid="export-data">⬇ ' + t('exportData') + '</button><label class="btn ghost file">⬆ ' + t('importData') + '<input type="file" accept=".json,application/json" id="impdata" data-testid="import-data"></label>' +
      '<button type="button" class="btn ghost" data-act="exp-csv" data-testid="export-csv">⬇ ' + t('exportCsv') + '</button><button type="button" class="btn ghost" data-act="demo" data-testid="demo">' + t('demo') + '</button>' +
      '<button type="button" class="btn danger" data-act="reset" data-testid="reset">' + t('reset') + '</button></div></fieldset></form>';
    return shell(h, '/settings');
  }
  function field(k, label, v, type, max, extra) { return '<div class="fld"><label for="f-' + k + '">' + label + '</label><input id="f-' + k + '" data-k="' + k + '" data-testid="f-' + k + '" type="' + type + '" value="' + esc(v) + '"' + (max ? ' maxlength="' + max + '"' : '') + ' ' + (extra || '') + '></div>'; }
  function color(k, label, v) { return '<div class="fld c"><label for="f-' + k + '">' + label + '</label><input id="f-' + k + '" data-k="' + k + '" data-testid="f-' + k + '" type="color" value="' + v + '"></div>'; }
  function previewTicket() { var s = state.settings; return ticket({ shop: s.shopName, tagline: s.tagline, name: s.lang === 'ar' ? 'مريم' : 'Mariam', code: 'K7QX2M', stamps: Math.min(s.goal - 1, Math.ceil(s.goal / 2) + 1), ready: 0, goal: s.goal, logo: s.logo, emoji: s.emoji, reward: s.reward }); }
  function viewPublicCard(qs) {
    var m = /(?:^|&)d=([^&]+)/.exec(qs), o = m && S.parseSnapshot(m[1]);
    if (!o) return '<main class="pub"><p class="empty">Invalid card link.</p></main>';
    applyTheme({ primary: o.primary, accent: o.accent, paper: o.paper, shopName: o.shop }, o.lang);
    var tmp = state.settings.lang; state.settings.lang = o.lang;
    var h = '<main class="pub">' + ticket({ shop: o.shop, tagline: '', name: o.name, code: o.code, stamps: o.stamps, ready: o.ready, goal: o.goal, logo: '', emoji: o.emoji, reward: o.reward }) +
      '<div class="codebox"><small>' + t('yourCode') + '</small><b data-testid="pub-code">' + esc(o.code) + '</b>' + (o.code ? barcode(o.code) : '') + '</div><p class="hint" data-testid="pub-note">' + t('snapshotNote', { d: o.at ? fmtDate(o.at) : '-' }) + '</p></main>';
    state.settings.lang = tmp; return h;
  }

  /* ---------- render ---------- */
  function render() {
    var r = route(), html, pub = r.path === '/card';
    if (!pub) applyTheme();
    if (state.pinHash && !unlocked && !pub) { $app.innerHTML = lockScreen(); var p = document.getElementById('lockpin'); if (p) p.focus(); return; }
    if (pub) html = viewPublicCard(r.qs);
    else if (r.path === '/customers') html = viewCustomers();
    else if (r.path.indexOf('/c/') === 0) html = viewCustomer(r.path.slice(3));
    else if (r.path === '/insights') html = viewInsights();
    else if (r.path === '/settings') html = viewSettings();
    else html = viewCounter();
    $app.innerHTML = html;
    var q = document.getElementById('q'); if (q && document.activeElement === document.body && query) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  }
  function lockScreen() { return '<main class="lock"><div class="ticket mini">' + logoBadge(state.settings) + '<h1>' + esc(state.settings.shopName) + '</h1><p>' + t('enterPin') + '</p><input id="lockpin" type="password" inputmode="numeric" maxlength="8" data-testid="lock-input"><button class="btn big" data-act="unlock" data-testid="unlock">' + t('unlock') + '</button><small id="lockerr" class="err"></small></div></main>'; }

  /* ---------- dialogs ---------- */
  function openDlg(html) { $dlg.innerHTML = html; if (!$dlg.open) $dlg.showModal(); }
  function closeDlg() { if ($dlg.open) $dlg.close(); }
  function newCustomerDlg() {
    openDlg('<form method="dialog" id="ncf"><h3>' + t('newCustomer') + '</h3><div class="fld"><label for="nn">' + t('name') + '</label><input id="nn" data-testid="nc-name" maxlength="40" required autocomplete="off"></div><div class="fld"><label for="np">' + t('phone') + '</label><input id="np" data-testid="nc-phone" inputmode="tel" maxlength="20" autocomplete="off"></div><div class="actions two"><button class="btn" value="ok" data-testid="nc-save">' + t('add') + '</button><button class="btn ghost" value="cancel" formnovalidate>' + t('cancel') + '</button></div></form>');
    document.getElementById('nn').focus();
  }
  function showCodeDlg(c) {
    var s = state.settings;
    openDlg('<div class="codeview" data-testid="code-view"><small>' + esc(s.shopName) + '</small><h3>' + esc(c.name) + '</h3><div class="bigcode">' + esc(c.code) + '</div>' + barcode(c.code) + '<p class="hint">' + t('scanHint') + '</p><button class="btn" data-act="closedlg">' + t('close') + '</button></div>');
  }
  function download(name, text, type) { var b = new Blob([text], { type: type || 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function readFile(file, cb) { var r = new FileReader(); r.onload = function () { cb(String(r.result)); }; r.onerror = function () { toast(t('badFile')); }; r.readAsText(file); }

  /* ---------- actions ---------- */
  function stampNow(c, n, amount) {
    var before = c.ready, earned;
    try { earned = S.addStamps(c, n, state.settings.goal); } catch (e) { toast('1 - 50'); return; }
    if (amount > 0) c.log[c.log.length - 1].amount = amount;
    save(); freshN = n % state.settings.goal || 0; render();
    toast(earned ? t('rewardEarned') : '✓ ' + t('stamped') + ' +' + n);
  }
  var actions = {
    lang: function () { state.settings.lang = state.settings.lang === 'ar' ? 'en' : 'ar'; save(); render(); },
    setlang: function (el) { state.settings.lang = el.dataset.l === 'ar' ? 'ar' : 'en'; save(); render(); },
    lock: function () { unlocked = false; render(); },
    unlock: function () {
      var v = S.latin(document.getElementById('lockpin').value); S.sha256hex(v).then(function (h) { if (h === state.pinHash) { unlocked = true; render(); } else document.getElementById('lockerr').textContent = t('wrongPin'); });
    },
    qstamp: function (el) { var c = byId(el.dataset.id); if (!c) return; S.addStamps(c, 1, state.settings.goal); save(); toast(c.name + ' +1 · ' + c.stamps + '/' + state.settings.goal); render(); },
    new: newCustomerDlg, closedlg: closeDlg,
    stamp: function (el) { var c = byId(route().path.slice(3)); if (c) stampNow(c, Number(el.dataset.n)); },
    'stamp-custom': function () { var c = byId(route().path.slice(3)), n = Math.floor(S.toNumber(document.getElementById('cn').value)); if (c && n >= 1 && n <= 50) stampNow(c, n); else toast('1 - 50'); },
    'stamp-amount': function () { var c = byId(route().path.slice(3)), a = S.toNumber(document.getElementById('amt').value), n = S.stampsForAmount(a, state.settings.spendPerStamp); if (c && n >= 1) stampNow(c, n, a); else toast('0'); },
    redeem: function () { var c = byId(route().path.slice(3)); if (!c) return; try { S.redeem(c); save(); render(); toast(t('redeemedMsg')); } catch (e) { toast(t('needReward')); } },
    undo: function () { var c = byId(route().path.slice(3)); if (c && S.undo(c)) { save(); render(); toast(t('undone')); } },
    show: function () { var c = byId(route().path.slice(3)); if (c) showCodeDlg(c); },
    share: function () {
      var c = byId(route().path.slice(3)); if (!c) return;
      var url = location.href.split('#')[0] + '#/card?d=' + S.enc(S.cardSnapshot(c, state.settings));
      (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { toast(t('linkCopied')); }, function () { openDlg('<h3>' + t('shareCard') + '</h3><textarea readonly rows="5" style="width:100%">' + esc(url) + '</textarea><button class="btn" data-act="closedlg">' + t('close') + '</button>'); });
      window.__lastShare = url;
    },
    wa: function () {
      var c = byId(route().path.slice(3)); if (!c || !c.phone) return;
      var st = state.settings, url = location.href.split('#')[0] + '#/card?d=' + S.enc(S.cardSnapshot(c, st));
      var msg = t('waMsg', { name: c.name || '', shop: st.shopName, a: c.stamps, b: st.goal }) + (c.ready ? ' ' + t(c.ready === 1 ? 'waReady1' : 'waReadyN', { n: c.ready, reward: st.reward }) : '') + '\n' + url;
      var link = S.waLink(c.phone, st.cc, msg); window.__lastWa = link;
      var w = window.open(link, '_blank', 'noopener'); if (!w) location.href = link;
    },
    print: function () { window.print(); },
    del: function () { var c = byId(route().path.slice(3)); if (c && confirm(t('confirmDel'))) { state.customers = state.customers.filter(function (x) { return x !== c; }); save(); location.hash = '#/customers'; } },
    emoji: function (el) { state.settings.emoji = el.dataset.e; save(); render(); },
    pal: function (el) { var p = PALETTES[Number(el.dataset.i)]; state.settings.primary = p.p; state.settings.accent = p.a; state.settings.paper = p.pa; save(); render(); },
    rmlogo: function () { state.settings.logo = ''; save(); render(); },
    setpin: function () { var v = S.latin(document.getElementById('pin').value); if (!/^\d{4,8}$/.test(v)) { toast(t('pinPh')); return; } S.sha256hex(v).then(function (h) { state.pinHash = h; unlocked = true; save(); render(); toast('✓'); }); },
    rmpin: function () { state.pinHash = ''; save(); render(); },
    'exp-brand': function () { download('stampa-branding-' + slug(state.settings.shopName) + '.json', JSON.stringify({ stampa: 'branding', version: 1, settings: Object.assign({}, state.settings, { pin: '' }) }, null, 2)); },
    'exp-data': function () { download('stampa-backup-' + S.dayKey(Date.now()) + '.json', JSON.stringify({ stampa: 'backup', version: 1, settings: state.settings, customers: state.customers }, null, 2)); },
    'exp-csv': function () { download('stampa-customers.csv', S.toCSV(state.customers), 'text/csv'); },
    demo: function () { demoData(); save(); render(); toast(t('demoAdded')); },
    reset: function () { if (confirm(t('confirmReset'))) { state = { settings: S.defaultSettings(), customers: [], pinHash: '' }; unlocked = true; save(); render(); } }
  };
  function slug(s) { return (s || 'shop').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, '-').replace(/^-|-$/g, '') || 'shop'; }
  function demoData() {
    var names = ['Mariam Hassan', 'Omar Adel', 'Nour El-Din', 'Salma Fathy', 'Karim Mostafa', 'Hana Samir'], now = Date.now(), g = state.settings.goal, rnd = mulberry(7);
    names.forEach(function (n, i) {
      var c = S.newCustomer(n, '0101' + String(1000000 + Math.floor(rnd() * 8999999)), existingCodes(), now, rnd);
      var visits = [3, 9, 1, 5, 12, 2][i];
      for (var v = 0; v < visits; v++) S.addStamps(c, 1, g, now - Math.floor(rnd() * 13) * 864e5 - v * 36e5);
      if (c.ready > 1) S.redeem(c, now - 36e5);
      state.customers.push(c);
    });
  }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el) return;
    var a = actions[el.dataset.act]; if (a) { e.preventDefault(); a(el); }
  });
  $dlg.addEventListener('close', function () {
    var f = document.getElementById('ncf');
    if ($dlg.returnValue === 'ok' && f) {
      var n = document.getElementById('nn').value.trim(); if (!n) return;
      var c = S.newCustomer(n, document.getElementById('np').value, existingCodes()); state.customers.push(c); save(); toast(t('added')); location.hash = '#/c/' + c.id; render();
    }
    $dlg.innerHTML = ''; $dlg.returnValue = '';
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.id === 'q') { query = el.value; var pos = el.selectionStart; render(); var q = document.getElementById('q'); q.focus(); q.setSelectionRange(pos, pos); return; }
    if (el.id === 'amt') { var o = document.getElementById('amtout'); o.textContent = t('stampsFromAmount', { n: S.stampsForAmount(el.value, state.settings.spendPerStamp) }); return; }
    if (el.dataset && el.dataset.k) {
      var k = el.dataset.k, draft = Object.assign({}, state.settings); draft[k] = el.value;
      var ns = S.sanitizeSettings(draft); if (k === 'shopName' && !el.value.trim()) ns.shopName = state.settings.shopName;
      var goalChanged = ns.goal !== state.settings.goal;
      if (k === 'goal' && !(Number(el.value) >= 3)) { return; }
      state.settings = ns; if (goalChanged) normalizeAll(); save(); applyTheme();
      var pv = document.getElementById('pv'); if (pv) pv.innerHTML = previewTicket();
      var bn = document.querySelector('.brand b'); if (bn) { bn.textContent = ns.shopName; document.querySelector('.brand small').textContent = ns.tagline; }
    }
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.id === 'logofile' && el.files[0]) {
      var img = new Image(), fr = new FileReader();
      fr.onload = function () { img.onload = function () { var m = 192, sc = Math.min(1, m / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(img.width * sc)); cv.height = Math.max(1, Math.round(img.height * sc)); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); state.settings.logo = S.sanitizeSettings({ logo: cv.toDataURL('image/png') }).logo; save(); render(); }; img.onerror = function () { toast(t('badFile')); }; img.src = fr.result; };
      fr.readAsDataURL(el.files[0]);
    }
    if (el.id === 'impbrand' && el.files[0]) readFile(el.files[0], function (txt) {
      try { var o = JSON.parse(txt); if (!o || o.stampa !== 'branding') throw 0; state.settings = S.sanitizeSettings(o.settings); normalizeAll(); save(); render(); toast(t('imported')); } catch (x) { toast(t('badFile')); }
    });
    if (el.id === 'impdata' && el.files[0]) readFile(el.files[0], function (txt) {
      try { var o = JSON.parse(txt); if (!o || o.stampa !== 'backup' || !Array.isArray(o.customers)) throw 0; state.settings = S.sanitizeSettings(o.settings); var imp = S.sanitizeCustomers(o.customers); if (!confirm(t('confirmRestore', { n: imp.length }))) return; state.settings = S.sanitizeSettings(Object.assign({}, o.settings, { pin: '' })); state.customers = imp; normalizeAll(); save(); render(); toast(t('imported')); } catch (x) { toast(t('badFile')); }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.id === 'lockpin') actions.unlock();
    if (e.key === 'Enter' && e.target.id === 'q') { var r = S.find(state.customers, query); if (r.length === 1) { query = ''; location.hash = '#/c/' + r[0].id; } }
  });
  window.addEventListener('hashchange', function () { if (route().path !== '/') query = ''; render(); window.scrollTo(0, 0); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () { });
  render();
})();
