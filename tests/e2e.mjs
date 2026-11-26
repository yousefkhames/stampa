// Browser click-through. Usage: node tests/e2e.mjs <base-url> [screenshot-dir]
import assert from 'node:assert/strict';
import { launch } from './cdp.mjs';
const base = process.argv[2] || 'http://127.0.0.1:8080/', shots = process.argv[3] || null;
const b = await launch(); let step = 0;
const ok = m => console.log('ok ' + (++step) + ' - ' + m);
try {
  await b.goto(base); await b.eval('localStorage.clear()'); await b.goto(base);
  assert.equal(await b.eval('document.documentElement.dir'), 'ltr'); ok('loads, LTR default');
  // XSS check with a hostile name, then delete it
  await b.eval('window.confirm=()=>true'); 
  await b.click('[data-testid=new-btn]'); await b.type('[data-testid=nc-name]', '<img src=x onerror="window.__xss=1">'); await b.click('[data-testid=nc-save]'); await b.sleep(400);
  assert.equal(await b.eval('window.__xss===undefined'), true); assert.equal(await b.count('.t-who img'), 0); await b.click('[data-testid=delete]'); await b.sleep(300); assert.equal(await b.eval('location.hash'), '#/customers'); ok('hostile name is escaped and customer deletes');
  await b.click('[data-testid=new-btn]'); await b.type('[data-testid=nc-name]', 'Mariam Hassan'); await b.type('[data-testid=nc-phone]', '0101 234 5678'); await b.click('[data-testid=nc-save]'); await b.sleep(400);
  assert.ok((await b.eval('location.hash')).startsWith('#/c/')); ok('customer created');
  const code = await b.text('.t-who .code'); assert.match(code, /^[A-Z2-9]{6}$/); ok('code ' + code);
  // stamping
  for (let i = 0; i < 3; i++) await b.click('[data-testid=stamp1]');
  assert.match(await b.text('[data-testid=progress]'), /3 of 8/); ok('3 single stamps');
  await b.click('[data-testid=stamp3]'); assert.match(await b.text('[data-testid=progress]'), /6 of 8/); ok('stamp x3');
  await b.type('[data-testid=custom-n]', '3'); await b.click('[data-testid=custom-go]');
  assert.match(await b.text('[data-testid=progress]'), /1 of 8/); assert.match(await b.text('[data-testid=ready]'), /1 reward ready/); ok('custom stamps roll into reward');
  if (shots) { await b.eval('scrollTo(0,0)'); await b.sleep(200); await b.shot(shots + '/customer.png'); };
  // undo & redo
  await b.click('[data-testid=undo]'); assert.match(await b.text('[data-testid=progress]'), /6 of 8/); assert.equal(await b.text('[data-testid=ready]'), null); ok('undo');
  await b.click('[data-testid=stamp3]'); await b.click('[data-testid=redeem]');
  assert.equal(await b.text('[data-testid=ready]'), null); ok('redeem');
  assert.ok((await b.count('[data-testid=history] > div')) >= 6); ok('history logged');
  // show code
  await b.click('[data-testid=show-code]'); assert.ok(await b.eval("document.getElementById('dlg').open")); assert.ok((await b.count('.barcode rect')) > 20); if (shots) await b.shot(shots + '/code.png'); await b.eval("document.querySelector('[data-act=closedlg]').click()"); ok('code + barcode view');
  // search by code & phone
  await b.click('[data-testid=nav-counter]'); await b.type('[data-testid=search]', code.toLowerCase()); assert.equal(await b.count('[data-testid=row]'), 1); await b.type('[data-testid=search]', '0101234'); assert.equal(await b.count('[data-testid=row]'), 1); await b.click('[data-testid=quick-stamp]'); assert.match(await b.text('.rp small'), /\d+\/8/); ok('quick stamp from search'); await b.type('[data-testid=search]', 'nobody'); assert.equal(await b.count('[data-testid=row]'), 0); ok('search by code, phone, miss');
  // share link round trip
  await b.type('[data-testid=search]', ''); await b.click('[data-testid=nav-customers]'); await b.click('[data-testid=row]');
  await b.eval("document.querySelector('[data-testid=share]').click()"); await b.sleep(300); await b.eval("document.getElementById('dlg').open&&document.getElementById('dlg').close()");
  const link = await b.eval('window.__lastShare'); assert.match(link, /#\/card\?d=/);
  await b.eval(`location.hash=${JSON.stringify(link.split('#')[1])}`); await b.sleep(400);
  assert.equal(await b.text('[data-testid=pub-code]'), code); assert.ok((await b.count('[data-testid=ticket]')) === 1); ok('public card link renders snapshot'); if (shots) await b.shot(shots + '/public-card.png');
  // settings: branding, language, RTL
  await b.eval("location.hash='#/settings'"); await b.sleep(300);
  await b.type('[data-testid=f-shopName]', 'عصير الدلتا'); await b.type('[data-testid=f-reward]', 'عصير مجاني'); await b.type('[data-testid=f-goal]', '10'); await b.type('[data-testid=f-spendPerStamp]', '25');
  await b.click('[data-testid=lang-ar]'); assert.equal(await b.eval('document.documentElement.dir'), 'rtl'); assert.equal(await b.eval("getComputedStyle(document.body).direction"), 'rtl'); ok('Arabic switches to RTL');
  assert.match(await b.text('.brand b'), /عصير الدلتا/); await b.click('[data-act=emoji][data-e="orange"]'); await b.click('[data-act=pal][data-i="1"]');
  assert.equal(await b.eval("getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()"), '#c2410c'); ok('branding applies live (name, icon, palette)');
  if (shots) await b.shot(shots + '/settings-ar.png');
  // spend rule
  await b.eval("location.hash='#/customers'"); await b.sleep(200); await b.click('[data-testid=row]');
  await b.type('[data-testid=amount]', '80'); assert.match(await b.text('[data-testid=amount-out]'), /3/); await b.click('[data-testid=amount-go]'); assert.match(await b.text('[data-testid=progress]'), /\u0645\u0646 10/); ok('spend per stamp (80 / 25 = 3)');
  // reload persistence
  await b.goto(base + '#/customers'); assert.equal(await b.count('[data-testid=row]'), 1); assert.equal(await b.eval("document.documentElement.dir"), 'rtl'); ok('state persists across reload');
  // demo + insights
  await b.eval("location.hash='#/settings'"); await b.sleep(200); await b.click('[data-testid=demo]'); await b.eval("location.hash='#/insights'"); await b.sleep(300);
  assert.ok(Number(await b.text('[data-testid=kpi-totalCustomers]')) >= 7); assert.equal(await b.count('[data-testid=chart] > div'), 14); ok('demo data + insights'); if (shots) await b.shot(shots + '/insights.png');
  // export branding & re-import
  const exported = await b.eval(`(async()=>{let cap=null;const o=URL.createObjectURL;URL.createObjectURL=(bl)=>{cap=bl;return o.call(URL,bl)};document.querySelector('[data-testid=export-brand]')?0:0;return 1})()`);
  await b.eval("location.hash='#/settings'"); await b.sleep(300);
  const json = await b.eval(`(async()=>{let cap=null;const o=URL.createObjectURL;URL.createObjectURL=(bl)=>{cap=bl;return o.call(URL,bl)};document.querySelector('[data-testid=export-brand]').click();await new Promise(r=>setTimeout(r,100));URL.createObjectURL=o;return cap?await cap.text():null})()`);
  const parsed = JSON.parse(json); assert.equal(parsed.stampa, 'branding'); assert.equal(parsed.settings.shopName, 'عصير الدلتا'); assert.equal(parsed.settings.goal, 10); assert.equal(parsed.settings.pin, ''); ok('branding export is valid JSON with edited values');
  // PIN lock
  await b.type('[data-testid=pin-input]', '1234'); await b.click('[data-testid=pin-set]'); await b.sleep(400); await b.click('[data-testid=lock]'); assert.ok(await b.count('[data-testid=lock-input]')); assert.equal(await b.count('[data-testid=nav-counter]'), 0);
  await b.type('[data-testid=lock-input]', '0000'); await b.click('[data-testid=unlock]'); await b.sleep(300); assert.ok(await b.count('[data-testid=lock-input]')); 
  await b.type('[data-testid=lock-input]', '1234'); await b.click('[data-testid=unlock]'); await b.sleep(300); assert.equal(await b.count('[data-testid=lock-input]'), 0); ok('PIN lock rejects wrong, accepts right');
  // Arabic-digit phone, WhatsApp message link, Arabic digits in custom stamps
  await b.eval("location.hash='#/'"); await b.sleep(250); await b.eval('window.confirm=()=>true; window.open=(u)=>{window.__opened=u;return {}}');
  await b.click('[data-testid=new-btn]'); await b.type('[data-testid=nc-name]', 'سلمى'); await b.type('[data-testid=nc-phone]', '٠١٠٠١٢٣٤٥٦٧'); await b.click('[data-testid=nc-save]'); await b.sleep(400);
  assert.ok((await b.eval('location.hash')).startsWith('#/c/'));
  await b.type('[data-testid=custom-n]', '٣'); await b.click('[data-testid=custom-go]');
  assert.match(await b.text('[data-testid=progress]'), /3/); ok('Arabic digits work in custom stamps');
  await b.click('[data-testid=wa]'); const wa = await b.eval('window.__opened');
  assert.match(wa, new RegExp('^https://wa\\.me/201001234567\\?text=')); assert.ok(decodeURIComponent(wa).includes('#/card?d=')); ok('WhatsApp link: country code added, card link inside');
  // no layout overflow on mobile
  for (const h of ['#/', '#/customers', '#/insights', '#/settings']) { await b.eval(`location.hash='${h}'`); await b.sleep(250); assert.ok(await b.eval('document.documentElement.scrollWidth<=window.innerWidth+1'), 'overflow at ' + h); }
  ok('no horizontal overflow on 390px');
  assert.deepEqual(b.logs, []); ok('no console errors');
  console.log('ALL PASSED (' + step + ' steps)');
} catch (e) { console.error('FAILED at step ' + (step + 1) + ':', e.message); console.error(b.logs); process.exitCode = 1; } finally { await b.close(); }
