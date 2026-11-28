const assert = require('node:assert/strict'), { serve, launch } = require('./cdp.js');
(async () => {
  const srv = await serve(8132); const b = await launch(); let fail = 0; const U = 'http://127.0.0.1:8132/';
  const step = async (n, f) => { try { await f(); console.log('ok  ' + n); } catch (e) { fail++; console.log('FAIL ' + n + ' ' + e.message); } };
  const issue = async (id) => { await b.eval("location.hash='#/owner'"); await b.waitFor('document.querySelector("#' + id + '")'); await b.click('#' + id); await b.waitFor("document.querySelector('#link')"); return b.eval("document.querySelector('#link').value"); };
  const scan = async (link) => { await b.eval("location.hash='#/'"); await b.eval("location.hash=" + JSON.stringify(link.slice(link.indexOf('#')))); await b.waitFor("document.querySelector('#result')"); return b.eval("document.querySelector('#result').textContent"); };
  try {
    await b.goto(U);
    await step('demo banner, empty card, byline', async () => { const t = await b.text(); assert.match(t, /وضع تجريبي/); assert.match(t, /0 من 6/); assert.match(t, /من تطوير يوسف خميس/); });
    await step('owner demo mode issues a QR code', async () => { const link = await issue('new-stamp'); assert.match(link, /#\/s\/.+\.demo$/); assert.ok(await b.eval("!!document.querySelector('.qrbox svg path')")); globalThis.L1 = link; });
    await step('scanning adds a stamp; second scan of same code is refused', async () => {
      assert.match(await scan(globalThis.L1), /تمت إضافة ختم/); assert.match(await b.text(), /1 من 6/);
      await b.eval("location.hash='#/'"); assert.match(await scan(globalThis.L1), /استُخدم من قبل/); assert.match(await b.text(), /1 من 6/);
    });
    await step('fill card, then stamp refused, reward code redeems', async () => {
      for (let i = 0; i < 5; i++) assert.match(await scan(await issue('new-stamp')), /تمت إضافة ختم/);
      assert.match(await b.text(), /6 من 6/); assert.ok(await b.eval("!!document.querySelector('#ready')")); assert.match(await scan(await issue('new-stamp')), /مكتملة/);
      assert.match(await scan(await issue('new-reward')), /تم استلام المكافأة/); assert.match(await b.text(), /0 من 6/);
    });
    await step('pasting a link into the card field works', async () => { const l = await issue('new-stamp'); await b.eval("location.hash='#/'"); await b.waitFor("document.querySelector('#paste')"); await b.type('#paste', l); await b.click('#apply'); await b.waitFor("document.querySelector('#result')"); assert.match(await b.text(), /1 من 6/); });
    await step('garbage code is rejected', async () => { await b.type('#paste', 'not-a-code'); await b.click('#apply'); await b.waitFor("document.querySelector('#result')"); assert.match(await b.eval("document.querySelector('#result').textContent"), /غير صالح/); });
    await step('signed flow: generate keys, use for testing, issue, scan', async () => {
      await b.eval("location.hash='#/owner'"); await b.waitFor("document.querySelector('#gen')"); await b.click('#gen'); await b.waitFor("document.querySelector('#use-test')"); assert.ok((await b.eval("document.querySelector('#pubjson').value")).includes('"kty"'));
      await b.click('#use-test'); await b.waitFor("document.querySelector('#mode').textContent.includes('فعلي')");
      const l = await issue('new-stamp'); assert.ok(!l.endsWith('.demo')); assert.match(await scan(l), /تمت إضافة ختم/);
      assert.match(await scan(globalThis.L1), /غير مقبول/);
    });
    await step('card backup restore rejects invalid data', async () => { await b.eval("location.hash='#/'"); await b.waitFor("document.querySelector('#restore')"); await b.type('#restore', '{"kit":"x"}'); await b.click('#do-restore'); await b.waitFor("document.querySelector('#toast.on')"); assert.match(await b.eval("document.querySelector('#toast').textContent"), /غير صالحة/); });
    await step('no script errors', async () => assert.deepEqual(b.logs, []));
    await b.eval("localStorage.clear();location.hash='#/'"); await b.eval("location.reload()"); await new Promise((r) => setTimeout(r, 800)); await b.viewport(412, 860, true);
    for (let i = 0; i < 4; i++) await scan(await issue('new-stamp')); await b.eval("location.hash='#/'"); await b.waitFor("document.querySelector('#progress')"); await b.shot('/tmp/stampa-card.png');
    await issue('new-stamp'); await b.shot('/tmp/stampa-owner.png');
  } finally { await b.close(); srv.close(); }
  process.exit(fail ? 1 : 0);
})();
