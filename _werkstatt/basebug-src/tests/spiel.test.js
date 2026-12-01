/* Vitest-Hülle: lädt das gebaute Spiel in jsdom und führt dieselben Tests aus wie tests/index.html im Browser.
   Vorbereitet für die Zeit, wenn Node.js installiert ist (npm test). */
import { describe, test, beforeAll } from 'vitest';
import { JSDOM } from 'jsdom';
import { fileURLToPath } from 'node:url';
import { TESTS } from './spiel.tests.js';

let w;
beforeAll(async () => {
  const datei = fileURLToPath(new URL('../../../spiele/basebug/index.html', import.meta.url));
  const dom = await JSDOM.fromFile(datei, { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true });
  await new Promise((ok) => dom.window.addEventListener('load', ok));
  const cw = dom.window; w = new Proxy({}, { get: (_, k) => cw.eval(String(k)) });
});

describe('BaseBug', () => {
  for (const [name, fn] of Object.entries(TESTS)) test(name, (ctx) => {
    const t = { fehl: [], ok(b, m) { if (!b) this.fehl.push(m || 'nicht erfüllt'); }, gleich(a, b) { if (a !== b) this.fehl.push(JSON.stringify(a) + ' statt ' + JSON.stringify(b)); }, uebersprungen() { ctx.skip(); } };
    fn(w, t);
    if (t.fehl.length) throw new Error(t.fehl.join('; '));
  });
});
