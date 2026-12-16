// Vygeneruje SCENAR.pdf: text k přednesu se zvýrazněnými místy, náhledy slidů a studijní přílohou.
// Spuštění: npm run build && npm run scenar:pdf   (potřebuje Playwright s Chromiem)
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { preview } from 'vite';
import { slides } from '../src/slides.js';
import { titles } from './titles.mjs';
import { typo } from '../src/typo.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = join(root, 'node_modules', '.scenar-pdf');
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  ({ chromium } = createRequire(process.env.PW_DIR || '/opt/node-tools/node_modules/')('playwright'));
}

const pad = (n) => String(n).padStart(2, '0');
const mmss = (s) => `${Math.floor(s / 60)}:${pad(s % 60)}`;
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// 1) náhledy slidů z tiskového režimu (?print)
const server = await preview({ root, preview: { port: 4188, strictPort: true }, logLevel: 'silent' });
const browser = await chromium.launch(process.env.CHR ? { executablePath: process.env.CHR } : {});
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
await page.goto('http://localhost:4188/?print');
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(2200);
const stages = await page.$$('.print-wrap .stage');
for (let i = 0; i < stages.length; i++) await stages[i].screenshot({ path: join(tmp, `s${pad(i + 1)}.png`) });
await server.httpServer.close();

// 2) HTML scénáře
const total = slides.reduce((a, s) => a + s.sec, 0);
let t = 0;
const sections = slides
  .map((s, i) => {
    const parts = esc(s.notes).split('[KLIK]');
    const paras = parts
      .map((p, k) => {
        const txt = p.trim().replace(/==(.+?)==/g, '<mark>$1</mark>').replace(/\[Ukázka ([^\]]+)\]/g, '<span class="demo"><b>▶ Živá ukázka</b> $1</span>').replace(/\[([^\]]+)\]/g, '<span class="note">$1</span>');
        return `<p>${k ? '<span class="klik">▶ KLIK</span> ' : ''}${txt}</p>`;
      })
      .join('');
    const from = t;
    t += s.sec;
    return `
<article class="slide">
  <div class="thumb"><img src="s${pad(i + 1)}.png" alt="Slide ${i + 1}"></div>
  <div class="text">
    <div class="meta"><span class="no">${pad(i + 1)}</span><span class="time">${mmss(from)}–${mmss(t)}, asi ${s.sec} s</span>${s.notes.includes('[Ukázka') ? '<span class="demo-tag">živá ukázka</span>' : ''}</div>
    <h2>${titles[s.id] || s.id}</h2>
    ${paras}
  </div>
</article>`;
  })
  .join('');

const font = (pkg, f) => pathToFileURL(join(root, 'node_modules', pkg, f)).href;
const study = readFileSync(join(root, 'scripts', 'priprava.html'), 'utf8');
const prep = readFileSync(join(root, 'scripts', 'pripravit.html'), 'utf8');
const html = `<!doctype html><html lang="cs"><head><meta charset="utf-8">
<link rel="stylesheet" href="${font('@fontsource/instrument-serif', '400.css')}">
<link rel="stylesheet" href="${font('@fontsource/instrument-serif', '400-italic.css')}">
<link rel="stylesheet" href="${font('@fontsource-variable/schibsted-grotesk', 'wght.css')}">
<link rel="stylesheet" href="${font('@fontsource/jetbrains-mono', '400.css')}">
<link rel="stylesheet" href="${font('@fontsource/jetbrains-mono', '500.css')}">
<style>
  :root { --ink:#1C1B19; --muted:#5e594f; --teal:#3A4D39; --plum:#b03c0b; --amber:#E8794A; --line:#D6D0C3; --navy:#1C1B19; --paper:#F4F1EA; }
  @page { size: A4; margin: 16mm 15mm 18mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: var(--paper); font: 10.2pt/1.55 'Schibsted Grotesk Variable', Arial, sans-serif; color: var(--ink); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .serif, h1, h2 { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; letter-spacing: -0.01em; }
  mark { background: #F1DDD0; box-shadow: inset 0 -1.2pt 0 #B03C0B; color: inherit; padding: 0 1.5pt; font-weight: 600; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
  code { font: 9.4pt 'JetBrains Mono', monospace; background: #E2E5D9; padding: 0 3pt; }

  /* titulní blok */
  .cover { background: var(--navy); color: #EFEAE0; padding: 18mm 14mm 12mm; margin-bottom: 9mm; }
  .eyebrow { font: italic 400 14pt/1.1 'Instrument Serif', serif; color: var(--plum); margin-bottom: 3pt; }
  .cover .eyebrow { color: var(--amber); }
  .cover h1 { font-size: 30pt; line-height: 1.02; font-weight: 650; letter-spacing: -0.6pt; }
  .cover .sub { font-family: 'Instrument Serif', serif; font-style: italic; font-weight: 400; font-size: 17pt; color: var(--amber); margin-top: 3pt; }
  .cover .who { margin-top: 10mm; display: flex; justify-content: space-between; font: 9pt 'JetBrains Mono', monospace; letter-spacing: .6pt; color: #A9A294; text-transform: uppercase; }
  .cover .who b { color: #EFEAE0; font-weight: 500; }
  .legend { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4mm; margin-bottom: 8mm; }
  .legend div { border: 1pt solid var(--line); padding: 3.2mm 3.6mm; font-size: 9.2pt; line-height: 1.4; }
  .legend b { display: block; font: 500 8pt 'JetBrains Mono', monospace; letter-spacing: .8pt; text-transform: uppercase; color: var(--teal); margin-bottom: 2pt; }

  /* slidy */
  .slide { display: grid; grid-template-columns: 58mm 1fr; gap: 6mm; padding: 5mm 0 5.5mm; border-top: 1pt solid var(--line); break-inside: avoid; }
  .thumb img { width: 58mm;  border: .6pt solid var(--line); display: block; }
  .meta { display: flex; gap: 8pt; align-items: baseline; font: 500 8.2pt 'JetBrains Mono', monospace; letter-spacing: .6pt; color: var(--muted); }
  .meta .no { color: #fff; background: var(--teal);  padding: 1pt 4pt; }
  h2 { font-size: 15pt; line-height: 1.15; font-weight: 620; margin: 2pt 0 4pt; letter-spacing: -0.2pt; }
  .text p { margin-bottom: 4.5pt; }
  .klik { font: 600 7.6pt 'JetBrains Mono', monospace; letter-spacing: .8pt; color: #F4F1EA; background: var(--plum); padding: 1pt 4pt; vertical-align: 1pt; white-space: nowrap; }

  /* studijní příloha */
  .study { break-before: page; }
  .after-prep { break-after: page; }
  .text .demo, .legend .demo { display: block; margin: 3pt 0 4pt; padding: 3pt 6pt; background: #DDE5D6; border-left: 3pt solid #3A4D39; font-size: 9pt; line-height: 1.45; color: #1C1B19; }
  .demo b { font: 600 7.6pt 'JetBrains Mono', monospace; letter-spacing: .5pt; color: #3A4D39; margin-right: 3pt; }
  .demo-tag { margin-left: 6pt; font: 600 7.4pt 'JetBrains Mono', monospace; color: #F4F1EA; background: #3A4D39; padding: 1pt 5pt; }
  .text .note, .legend .note { display: block; margin: 2pt 0 3pt; padding: 2pt 0 2pt 7pt; border-left: 2pt solid var(--line); font-size: 8.6pt; line-height: 1.4; font-style: italic; color: var(--muted); }
  .study.prep { break-before: auto; margin-top: 9mm; }
  .prep code { font: 8.4pt/1.5 'JetBrains Mono', monospace; background: #ECE7DC; padding: 0 2pt; overflow-wrap: anywhere; }
  .prep ol ol { margin-top: 2pt; }
  .study h1 { font-size: 26pt; line-height: 1.05; font-weight: 650; margin-bottom: 4pt; }
  .study .lead { color: var(--muted); font-size: 10.6pt; margin-bottom: 6mm; }
  .study h2 { font-size: 14.5pt; margin: 7mm 0 3mm; padding-top: 3mm; border-top: 1pt solid var(--line); break-after: avoid; }
  .study p { margin-bottom: 5pt; }
  .study ul, .study ol { padding-left: 14pt; } .study li { margin-bottom: 4pt; }
  table { border-collapse: collapse; width: 100%; font-size: 9.8pt; }
  th, td { text-align: left; vertical-align: top; padding: 4pt 6pt 4pt 0; border-bottom: .6pt solid var(--line); }
  .gloss th { width: 36mm; font-weight: 600; }
  .gloss th span, .reading span { font: 400 8pt 'JetBrains Mono', monospace; color: var(--muted); }
  .calc th { width: 46mm; font-weight: 600; }
  tr { break-inside: avoid; }
  .formula { font: 600 15pt 'JetBrains Mono', monospace; text-align: center; border: 1pt solid var(--teal); color: var(--teal); padding: 3mm; margin: 2mm 0 3mm; }
  .qa dt { font-weight: 600; margin-top: 4mm; break-after: avoid; }
  .qa dt::before { content: 'Otázka: '; font-family: 'JetBrains Mono', monospace; color: var(--plum); }
  .qa dd { margin: 1.5pt 0 0 0; padding-left: 9pt; border-left: 2pt solid var(--line); break-inside: avoid; }
  .reading li { margin-bottom: 5pt; } .reading a { display: block; font: 8.2pt/1.5 'JetBrains Mono', monospace; color: var(--teal); text-decoration: underline; word-break: break-all; }
  a { color: var(--teal); }
  .cheat { margin-top: 8mm; background: var(--navy); color: #EFEAE0;  padding: 5mm 6mm; break-inside: avoid; }
  .cheat .eyebrow { color: var(--amber); }
  .cheat p { margin-bottom: 3pt; } .cheat b { color: var(--amber); font-weight: 600; }
</style></head><body>
<header class="cover">
  <p class="eyebrow">Scénář přednesu, KIV/PTE, 2. samostatná práce, 16. 12. 2026</p>
  <h1>Délicious pod zátěží</h1>
  <p class="sub">monitoring, zátěž a fuzzing</p>
  <div class="who"><span><b>Oldřich Jan Švehla</b></span><span>${slides.length} slidů, plán ${mmss(total)}</span></div>
</header>
<div class="legend">
  <div><b>Zvýraznění</b><mark>Klíčové věty</mark>, skoro doslova.</div>
  <div><b>Klik</b><span class="klik">▶ KLIK</span> posun o krok (šipka → nebo mezerník).</div>
  <div><b>Poznámky</b><span class="note">Šedá kurzíva: pro mě, nahlas se neříká.</span></div>
  <div><b>Ukázka</b><span class="demo">Zelený blok: co živě proklikat.</span></div>
  <div><b>Čas</b>Plán od začátku, v režimu řečníka (P) i časovač.</div>
</div>
${prep}
<div class="after-prep"></div>
${sections}
${study}
</body></html>`;
const htmlPath = join(tmp, 'scenar.html');
// česká typografie jen v textu (ne ve stylech ani v atributech)
const cut = html.lastIndexOf('</style>') + 8;
const typeset = html.slice(0, cut) + html.slice(cut).replace(/>([^<]+)</g, (m, txt) => '>' + typo(txt) + '<');
writeFileSync(htmlPath, typeset);

// 3) PDF
const pdfPage = await browser.newPage();
await pdfPage.goto(pathToFileURL(htmlPath).href);
await pdfPage.evaluate(() => document.fonts.ready);
await pdfPage.pdf({
  path: join(root, 'SCENAR.pdf'),
  format: 'A4',
  printBackground: true,
  displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  footerTemplate: `<div style="width:100%;font:8px 'JetBrains Mono',monospace;color:#5e594f;padding:0 15mm;display:flex;justify-content:space-between;letter-spacing:.5px"><span>Scénář přednesu: Délicious pod zátěží, Oldřich Jan Švehla</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
  margin: { top: '16mm', bottom: '18mm', left: '15mm', right: '15mm' },
});
await browser.close();
console.log('SCENAR.pdf hotovo');
