// Generates README screenshots. Usage: node tests/shots.mjs <base-url> <out-dir>
import { launch } from './cdp.mjs';
const base = process.argv[2], out = process.argv[3];
const b = await launch();
await b.goto(base); await b.eval('localStorage.clear()'); await b.goto(base + '#/settings'); await b.click('[data-testid=demo]');
const top = async (h, f) => { await b.eval(`location.hash='${h}'`); await b.sleep(400); await b.eval('scrollTo(0,0)'); await b.sleep(150); await b.shot(`${out}/${f}.png`); };
await top('#/', '1-counter');
const id = await b.eval("JSON.parse(localStorage.getItem('stampa.v1')).customers[1].id");
await b.eval(`location.hash='#/c/${id}'`); await b.sleep(300); await b.click('[data-testid=stamp1]'); await b.eval('scrollTo(0,0)'); await b.sleep(900); await b.shot(`${out}/2-card.png`);
await top('#/insights', '3-insights');
await b.eval(`location.hash='#/settings'`); await b.sleep(300); await b.click('[data-act=pal][data-i="2"]'); await b.click('[data-act=emoji][data-e="leaf"]'); await b.type('[data-testid=f-shopName]', 'Fresh Press'); await b.type('[data-testid=f-tagline]', 'Cold-pressed juice bar'); await b.eval('scrollTo(0,0)'); await b.sleep(200); await b.shot(`${out}/4-branding.png`);
await b.click('[data-testid=lang-ar]'); await b.eval(`location.hash='#/c/${id}'`); await b.sleep(400); await b.eval('scrollTo(0,0)'); await b.sleep(900); await b.shot(`${out}/5-arabic-rtl.png`);
await b.close();
