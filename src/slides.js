// Obsah prezentace. Každý slide:
//   id, cls ('paper' | 'dark'), section (hlavička), tr (přechod při vstupu: 'slide' | 'wipe' | 'zoom'),
//   head (false = bez hlavičky), sec (časový odhad v s), html, notes.
// [KLIK] v poznámkách = další krok (šipka / mezerník). Ostatní text v [ ] = poznámky pro mě, nahlas se neříkají.
// Všechna čísla pocházejí z měření 6.–7. 12. 2026 (k6/results, VYSLEDKY.md v repozitáři semestrálky).

const C = {
  ink: '#1C1B19',
  paper: '#F4F1EA',
  teal: '#3A4D39',
  tealSoft: '#E2E5D9',
  plum: '#b03c0b',
  plumSoft: '#F1DDD0',
  plumLight: '#E8794A',
  amber: '#EFEAE0',
  line: '#D6D0C3',
  muted: '#5e594f',
  onDark: '#EFEAE0',
  onDarkMuted: '#A9A294',
};
const MONO = `font-family="JetBrains Mono, monospace"`;

// --- data z měření -----------------------------------------------------------

// stress: propustnost serveru (req/s) podle počtu virtuálních uživatelů (export z Elasticsearch, okna 30 s)
const stressPts = [[0, 0], [50, 58], [100, 115], [150, 166], [200, 170], [214, 172], [243, 172], [271, 172], [321, 174], [329, 177], [353, 174], [379, 176], [406, 175], [428, 178]];
const sx = (vu) => 110 + vu * (1500 / 450);
const sy = (rps) => 470 - rps * (400 / 200);
const stressLine = stressPts.map(([v, r]) => `${sx(v).toFixed(1)},${sy(r).toFixed(1)}`).join(' ');
const stressDots = stressPts.slice(1).map(([v, r]) => `<circle cx="${sx(v).toFixed(1)}" cy="${sy(r).toFixed(1)}" r="8" fill="${C.teal}"/>`).join('');
const stressGrid = [0, 50, 100, 150, 200]
  .map((r) => `<line x1="110" x2="1620" y1="${sy(r)}" y2="${sy(r)}" stroke="${C.line}" stroke-width="1.5"/><text x="96" y="${sy(r) + 7}" text-anchor="end" fill="${C.muted}" font-size="19" ${MONO}>${r}</text>`)
  .join('') +
  [0, 100, 200, 300, 400].map((v) => `<text x="${sx(v)}" y="505" text-anchor="middle" fill="${C.muted}" font-size="19" ${MONO}>${v}</text>`).join('');

// spike: P95 na serveru po 30 s (ms)
const spikeVals = [5.7, 4.9, 5.5, 491, 45.7, 16.3, 4.9, 5.1, 11.5, 7.8, 5.1, 5.7];
const spikeBars = spikeVals
  .map((v, i) => {
    const h = Math.max(v * (300 / 500), 4);
    const x = 40 + i * 70;
    const hot = v > 40;
    return `<rect x="${x}" y="${330 - h}" width="48" height="${h}" rx="0" fill="${hot ? C.plumLight : C.amber}"/>` +
      `<text x="${x + 24}" y="${322 - h}" text-anchor="middle" fill="${hot ? C.plumLight : C.onDarkMuted}" font-size="19" ${MONO}>${v >= 10 ? Math.round(v) : String(v).replace('.', ',')}</text>`;
  })
  .join('');

// fuzzing: stavové kódy odpovědí (síťový log RESTleru, 30 min)
const codes = [['400', 6178], ['200', 3694], ['201', 676], ['422', 227], ['404', 147], ['403', 143], ['401', 116], ['414', 60], ['204', 42], ['5xx', 0]];
const codeBars = codes
  .map(([c, n], i) => {
    const y = i * 44;
    const w = (n / 6178) * 560;
    const col = c.startsWith('2') ? C.teal : c === '5xx' ? C.plum : C.muted;
    return `<text x="0" y="${y + 27}" fill="${C.ink}" font-size="21" font-weight="600" ${MONO}>${c}</text>` +
      (w > 0 ? `<rect x="70" y="${y + 6}" width="${w.toFixed(0)}" height="28" rx="0" fill="${col}"/>` : '') +
      `<text x="${(80 + w).toFixed(0)}" y="${y + 27}" fill="${c === '5xx' ? C.plum : C.ink}" font-size="20" ${c === '5xx' ? 'font-weight="700"' : ''} ${MONO}>${n.toLocaleString('cs-CZ').replace(/\s/g, ' ')}</text>`;
  })
  .join('');

// předěl kapitoly
const divider = (n, title, sub) => `
<p class="display" aria-hidden="true" style="right:96px;top:150px;width:900px;text-align:right;font-size:560px;color:transparent;-webkit-text-stroke:2px rgba(232,121,74,.7);letter-spacing:-20px">${n}</p>
<h1 class="display" data-split style="left:124px;top:390px;width:1300px;font-size:150px">${title}</h1>
<p class="body muted" style="left:128px;top:${title.includes('<br>') ? 730 : 600}px;width:1000px">${sub}</p>`;

const box = (x, y, w, h, title, sub, fill, stroke, txt = C.ink) => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="0" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
  <text x="${x + 24}" y="${y + 44}" fill="${txt}" font-size="28" font-weight="600" ${MONO}>${title}</text>
  ${sub.map((s, i) => `<text x="${x + 24}" y="${y + 82 + i * 30}" fill="${txt === C.ink ? C.muted : C.onDarkMuted}" font-size="21" ${MONO}>${s}</text>`).join('')}`;

// --- slidy -----------------------------------------------------------------

export const slides = [
  {
    id: 'cover',
    cls: 'dark',
    head: false,
    sec: 35,
    html: `
<svg aria-label="Propustnost serveru roste s počtem uživatelů a od 150 uživatelů se zastaví" style="left:0;top:0" width="1920" height="1080" viewBox="0 0 1920 1080">
  <line x1="1060" y1="560" x2="1060" y2="968" stroke="${C.plumLight}" stroke-width="3" stroke-dasharray="10 9"/>
  <text x="1080" y="590" fill="${C.plumLight}" font-size="22" letter-spacing="1.5" ${MONO}>150 PROCESŮ APACHE</text>
  <polyline class="draw" style="--len:2000" points="64,960 560,830 1060,700 1300,692 1600,688 1880,684" fill="none" stroke="${C.plumLight}" stroke-width="4" stroke-linejoin="round"/>
  <g stroke="${C.onDarkMuted}" stroke-opacity=".6" stroke-width="2" fill="none">
    <polyline points="64,600 64,968 1880,968"/>
    <polyline points="56,614 64,600 72,614"/>
    <polyline points="1866,960 1880,968 1866,976"/>
  </g>
  <text transform="translate(48 960) rotate(-90)" fill="${C.onDarkMuted}" font-size="19" letter-spacing="1.5" ${MONO}>REQ/S →</text>
  <text x="1880" y="952" text-anchor="end" fill="${C.onDarkMuted}" font-size="19" letter-spacing="1.5" ${MONO}>UŽIVATELÉ →</text>
  <text x="1880" y="670" text-anchor="end" fill="${C.amber}" font-size="22" letter-spacing="1.5" ${MONO}>~175 REQ/S A DÁL NIC</text>
</svg>
<div class="brand" style="left:128px;top:96px"><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="#E8794A" fill-rule="evenodd" d="M.5 6a.5.5 0 0 0-.488.608l1.652 7.434A2.5 2.5 0 0 0 4.104 16h5.792a2.5 2.5 0 0 0 2.44-1.958l.131-.59a3 3 0 0 0 1.3-5.854l.221-.99A.5.5 0 0 0 13.5 6H.5ZM13 12.5a2.010 2.010 0 0 1-.316-.025l.867-3.898A2.001 2.001 0 0 1 13 12.5Z"/><path fill="#E8794A" d="M4.4.8 4.2 1.1c-.2.3-.4.6-.4.8 0 .3.3.6.6 1 .3.4.6.8.6 1.3 0 .5-.4 1.1-.8 1.6a.5.5 0 0 1-.8-.6c.3-.4.5-.8.5-1 0-.2-.2-.5-.5-.9C3.1 2.9 3 2.4 3 1.5c0-.6.5-1.2.6-1.4A.5.5 0 0 1 4.4.8Zm3 0-.2.3c-.2.3-.4.6-.4.8 0 .3.3.6.6 1 .3.4.6.8.6 1.3 0 .5-.4 1.1-.8 1.6a.5.5 0 0 1-.8-.6c.3-.4.5-.8.5-1 0-.2-.2-.5-.5-.9C6.1 2.9 6 2.4 6 1.5c0-.6.5-1.2.6-1.4A.5.5 0 0 1 7.4.8Zm3 0-.2.3c-.2.3-.4.6-.4.8 0 .3.3.6.6 1 .3.4.6.8.6 1.3 0 .5-.4 1.1-.8 1.6a.5.5 0 0 1-.8-.6c.3-.4.5-.8.5-1 0-.2-.2-.5-.5-.9C9.1 2.9 9 2.4 9 1.5c0-.6.5-1.2.6-1.4A.5.5 0 0 1 10.4.8Z"/></svg><span>Délicious</span></div>
<p class="kicker" style="left:128px;top:196px;width:1400px">2. samostatná práce | KIV/PTE Pokročilé testování | ZČU FAV</p>
<h1 class="display" data-split style="left:120px;top:236px;width:1650px;font-size:184px">Délicious pod zátěží</h1>
<p class="italic" style="left:128px;top:418px;width:1500px;font-size:70px;line-height:1.1"><span class="grad">monitoring, zátěž a fuzzing</span></p>
<p class="body" style="left:128px;top:520px;width:860px;color:${C.onDarkMuted}">OpenTelemetry a Kibana, pět scénářů v k6 a RESTler nad vlastní webovou aplikací.</p>
<p class="label" style="left:128px;top:990px;width:800px;color:${C.onDark}">Oldřich Jan Švehla</p>
<p class="label right" style="left:992px;top:990px;width:800px">16. 12. 2026</p>`,
    notes: `[Předem: docker compose up -d, otevřená Kibana (Load) a Swagger, ve Swaggeru hotový produkt Demo pizza a objednávka, přihlášený admin, DELETE a GET předvyplněné. Viz Příprava na začátku.] Dobrý den, jmenuju se Oldřich Jan Švehla. Testoval jsem ==svou semestrálku z KIV/WEB, rozvoz jídla Délicious==. Poslal jsem na ni ==skoro tři sta tisíc požadavků== a půl hodiny ji rozbíjel fuzzer. Ukážu, kde se láme, co k tomu řekl monitoring, a ==dvě chyby, o kterých jsem jako autor nevěděl==.`,
  },

  {
    id: 'teze',
    cls: 'paper',
    section: 'Výsledek v kostce',
    tr: 'slide',
    sec: 24,
    html: `
<div class="panel" style="left:128px;top:150px;width:808px;height:520px">
  <p class="n">stabilita</p>
  <h2 class="title" style="font-size:56px;margin-top:14px">Aplikace nespadla ani jednou.</h2>
  <p class="display teal" style="font-size:150px;line-height:1;margin-top:40px"><span data-count>0</span>× 5xx</p>
  <p class="small" style="margin-top:30px">Ve všech pěti zátěžových scénářích i ve 30 minutách fuzzingu.</p>
</div>
<div class="panel" style="left:984px;top:150px;width:808px;height:520px">
  <p class="n">limity</p>
  <h2 class="title plum" style="font-size:56px;margin-top:14px">Láme se jinde.</h2>
  <p class="body" style="margin-top:40px"><b>Konfigurace serveru:</b> strop ~150 souběžných uživatelů, i když procesor má rezervu.</p>
  <p class="body" style="margin-top:24px"><b>Integrita dat:</b> smazání produktu potichu mění staré objednávky.</p>
</div>
<p class="italic" data-step="1" style="left:128px;top:760px;width:1664px;font-size:72px;line-height:1.1">Aplikace drží. <span class="plum">Nedrží server a data.</span></p>`,
    notes: `Výsledek předem: ==aplikace ani jednou nespadla==, nula odpovědí 5xx. Limity má jinde: ==v konfiguraci webového serveru== kolem sto padesáti uživatelů a ==v integritě dat==. [KLIK] Aplikace drží, nedrží server a data. [5xx = chyba serveru (např. 500 Internal Server Error), tedy skutečná chyba aplikace. 4xx = API odmítlo neplatný vstup, to je správné chování. Integrita dat = data v databázi si neodporují (objednávka má položky, součet sedí), podrobně slide 16.] [Kdyby se ptali na 5xx v dashboardu za celý den: tři odpovědi 503 na /api/v1/health kolem 12:00, 12:20 a 12:50. To je health check během restartu databáze mezi scénáři (run_all.ps1, Reset-Db), mimo samotné testy. /health při nedostupné DB schválně vrací 503.]`,
  },

  {
    id: 'd1',
    cls: 'dark',
    section: 'Část 01',
    tr: 'wipe',
    sec: 5,
    html: divider('01', 'Aplikace<br>a monitoring', 'Co testuju, jak to běží a co všechno se měří.'),
    notes: `Začnu aplikací a monitoringem.`,
  },

  {
    id: 'aplikace',
    cls: 'paper',
    section: '01 Aplikace a monitoring',
    tr: 'slide',
    sec: 28,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Testovaná aplikace</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Délicious: PHP, MVC, Twig, MariaDB</h2>
<p class="body" style="left:128px;top:320px;width:700px">Zákazník objedná jídlo z restaurace, dodavatel spravuje nabídku a vyřizuje objednávky, admin schvaluje dodavatele.</p>
<p class="body" style="left:128px;top:520px;width:700px">Původně čistě webová aplikace. <b>REST API jsem dopsal</b>, protože bez popisu API nejde použít RESTler.</p>
<p class="chip" style="left:128px;top:740px">111 uživatelů, 300 produktů, 1 000 objednávek</p>
<table class="tbl" style="left:900px;top:320px;width:892px">
  <tr><th style="width:420px">REST API /api/v1</th><th>operace</th></tr>
  <tr><td>Přihlášení (Bearer token)</td><td style="font-family:IBM Plex Mono,monospace;font-size:24px">register, login, logout</td></tr>
  <tr><td>Produkty (CRUD)</td><td style="font-family:IBM Plex Mono,monospace;font-size:24px">GET POST PUT PATCH DELETE</td></tr>
  <tr><td>Objednávky + stavový automat</td><td style="font-family:IBM Plex Mono,monospace;font-size:24px">GET POST PATCH DELETE</td></tr>
  <tr><td>Uživatelé (admin)</td><td style="font-family:IBM Plex Mono,monospace;font-size:24px">GET PATCH DELETE</td></tr>
  <tr><td>Validace, chyby s trace_id</td><td style="font-family:IBM Plex Mono,monospace;font-size:24px">400 401 403 404 409 422</td></tr>
</table>
<p class="small muted" style="left:900px;top:820px;width:892px">21 operací, OpenAPI 3.0, Swagger UI na /api-docs.html</p>`,
    notes: `Délicious je PHP aplikace s MariaDB: zákazník objednává, dodavatel spravuje nabídku, admin schvaluje. ==API původně neměla==, a protože RESTler bez popisu API nefunguje, ==dopsal jsem jednadvacet operací== s OpenAPI a Swaggerem. Validace je striktní a ==každá chyba vrací trace_id==. [21 operací = produkty 6 (výpis, detail, vytvoření, PUT, PATCH, smazání), objednávky 5, uživatelé 5, přihlášení 3 (registrace, login, logout), dodavatelé 1, health 1. trace_id = jedinečné ID trasy požadavku. Klient ho dostane v každé chybové odpovědi a podle něj se v Kibaně najde přesně ten požadavek i jeho SQL dotazy. Do původního kódu webu se sáhlo jen v 5 souborech kvůli napojení, web se chová stejně.]`,
  },

  {
    id: 'architektura',
    cls: 'paper',
    section: '01 Aplikace a monitoring',
    tr: 'slide',
    sec: 40,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Architektura | vše v Dockeru</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Aplikace, monitoring a generátory zátěže</h2>
<svg aria-label="k6 a RESTler posílají požadavky na web (Apache a PHP), ten se ptá MariaDB a posílá trasy a logy do OTel Collectoru; Collector sbírá metriky a ukládá vše do Elasticsearch, nad kterým běží Kibana" style="left:128px;top:320px" width="1664" height="640" viewBox="0 0 1664 640">
  <defs>
    <marker id="ai" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${C.ink}"/></marker>
    <marker id="ap" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${C.teal}"/></marker>
  </defs>
  <path d="M300,120 L418,190" stroke="${C.ink}" stroke-width="3" fill="none" marker-end="url(#ai)"/>
  <path d="M300,320 L418,250" stroke="${C.ink}" stroke-width="3" fill="none" marker-end="url(#ai)"/>
  <path d="M610,320 L610,418" stroke="${C.ink}" stroke-width="3" fill="none" marker-end="url(#ai)"/>
  <path d="M800,215 L918,215" stroke="${C.teal}" stroke-width="3" fill="none" marker-end="url(#ap)"/>
  <path d="M150,60 L150,20 L1090,20 L1090,118" stroke="${C.teal}" stroke-width="3" fill="none" stroke-dasharray="10 8" marker-end="url(#ap)"/>
  <path d="M800,490 L1090,490 L1090,312" stroke="${C.teal}" stroke-width="3" fill="none" stroke-dasharray="10 8" marker-end="url(#ap)"/>
  <path d="M1260,215 L1358,215" stroke="${C.teal}" stroke-width="3" fill="none" marker-end="url(#ap)"/>
  <path d="M1512,280 L1512,398" stroke="${C.teal}" stroke-width="3" fill="none" marker-end="url(#ap)"/>
  <text x="560" y="50" fill="${C.teal}" font-size="19" ${MONO}>průběh zátěže k6 (OTLP)</text>
  <text x="812" y="200" fill="${C.teal}" font-size="19" ${MONO}>OTLP</text>
  <text x="812" y="246" fill="${C.teal}" font-size="19" ${MONO}>trasy</text>
  <text x="812" y="270" fill="${C.teal}" font-size="19" ${MONO}>+ logy</text>
  <text x="826" y="530" fill="${C.teal}" font-size="19" ${MONO}>metriky: CPU/RAM kontejnerů,</text>
  <text x="826" y="556" fill="${C.teal}" font-size="19" ${MONO}>procesy Apache, vlákna DB</text>
  <text x="626" y="378" fill="${C.muted}" font-size="19" ${MONO}>SQL</text>
  ${box(0, 60, 300, 120, 'k6 2.3', ['generátor zátěže', '(Windows)'], C.ink, C.ink, C.onDark)}
  ${box(0, 260, 300, 120, 'RESTler 9.3', ['fuzzer REST API', '(kontejner)'], C.ink, C.ink, C.onDark)}
  ${box(420, 120, 380, 200, 'web', ['Apache prefork, PHP 8.2', 'Délicious + REST API', 'instrumentace OTel', '2 CPU, 1 GB, 150 procesů'], C.paper, C.ink)}
  ${box(420, 420, 380, 140, 'MariaDB 10.11', ['1 CPU, 512 MB', 'max 151 spojení'], C.paper, C.ink)}
  ${box(920, 120, 340, 190, 'OTel Collector', ['contrib 0.145', 'příjem OTLP', '+ sběr metrik'], C.tealSoft, C.teal)}
  ${box(1360, 150, 304, 130, 'Elasticsearch', ['traces, logs', 'a metrics'], C.tealSoft, C.teal)}
  ${box(1360, 400, 304, 130, 'Kibana 8.19', ['dashboard,', 'Discover'], C.tealSoft, C.teal)}
</svg>`,
    notes: `Všechno běží v Dockeru, ==web má dvě jádra a gigabajt paměti==. Zátěž posílá k6 z Windows, fuzzer RESTler z kontejneru. Aplikace posílá ==trasy a logy přes OpenTelemetry==, Collector přidá metriky kontejnerů, ==procesů Apache== a databáze a ukládá je do Elasticsearch. Místo Grafany ze zadání používám Kibanu z cvičení; ==díky OpenTelemetry by šla Grafana připojit bez změny aplikace==. [Collector je prostředník: přijímá data z aplikace a k6, sám sbírá metriky Dockeru, Apache a MariaDB a všechno posílá do Elasticsearch. Limity 2 jádra a 1 GB: aby aplikace měla pevně dané prostředky jako na serveru a měření šla zopakovat. OTLP = protokol OpenTelemetry pro přenos dat.]`,
  },

  {
    id: 'monitoring',
    cls: 'paper',
    section: '01 Aplikace a monitoring',
    tr: 'slide',
    sec: 74,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Co se měří</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Trasy, logy a metriky v jednom dashboardu</h2>
<div class="panel" style="left:128px;top:330px;width:530px;height:330px">
  <p class="n">trasy</p>
  <p class="small" style="margin-top:16px">Každý HTTP požadavek je span (routa, metoda, kód, doba). Pod ním <b>span každého SQL dotazu</b> → počet dotazů na požadavek.</p>
</div>
<div class="panel" style="left:695px;top:330px;width:530px;height:330px">
  <p class="n">logy</p>
  <p class="small" style="margin-top:16px">Chyby validace, neúspěšná přihlášení, objednávky, výjimky. Propojené s trasou přes <b>trace_id</b>.</p>
</div>
<div class="panel" style="left:1262px;top:330px;width:530px;height:330px">
  <p class="n">metriky</p>
  <p class="small" style="margin-top:16px">CPU a RAM kontejnerů, <b>obsazené procesy Apache</b>, spojení MariaDB, virtuální uživatelé k6.</p>
</div>
<p class="chip" style="left:128px;top:720px">Provoz, výkonnost, prostředky, chybovost 4xx / 5xx, průběh zátěže</p>
<p class="body" data-step="1" style="left:128px;top:830px;width:1664px"><span class="mark">Živá ukázka v Kibaně:</span> 19 grafů. Instrumentace PHP je vlastní lehká knihovna bez závislostí.</p>`,
    notes: `Měřím trasy, logy a metriky. Každý požadavek je span a ==pod ním span každého SQL dotazu==. [KLIK] [Ukázka asi 40 s: Alt+Tab do Kibany (Load) → graf provozu nahoře → dolů k tabulce Endpointy, sloupec SQL/req → Alt+Tab zpět.] Tohle je dashboard z load testu. Nejzajímavější je poslední sloupec: ==u většiny endpointů tři SQL dotazy, u výpisu objednávek devatenáct==. Chyby serveru a odmítnutí 4xx mají ==každé svůj graf==. [Span = jeden úsek práce s časem začátku a délkou. HTTP požadavek je kořenový span, pod ním jsou spany SQL dotazů. SQL/req = průměrný počet dotazů do databáze na jeden požadavek. Výpis objednávek dělá 1 dotaz na seznam a pak zvlášť dotaz na položky každé objednávky, to je N+1 (slide 10).]`,
  },

  {
    id: 'd2',
    cls: 'dark',
    section: 'Část 02',
    tr: 'wipe',
    sec: 5,
    html: divider('02', 'Zátěž', 'Pět scénářů v k6 a místo, kde se systém láme.'),
    notes: `Teď zátěžové testy.`,
  },

  {
    id: 'scenare',
    cls: 'paper',
    section: '02 Zátěž',
    tr: 'slide',
    sec: 27,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Zátěžové scénáře | k6</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Pět scénářů, stejné chování uživatelů</h2>
<table class="tbl" style="left:128px;top:320px;width:1664px">
  <tr><th style="width:250px">Scénář</th><th style="width:780px">Průběh</th><th style="width:420px">Cíl</th><th>Délka</th></tr>
  <tr><td>Baseline</td><td>5 VU konstantně</td><td>referenční hodnoty</td><td class="v">5 min</td></tr>
  <tr><td>Load</td><td>náběh na 20 VU, drží, náběh na 50 VU, drží</td><td>očekávaný provoz</td><td class="v">14 min</td></tr>
  <tr><td>Stress</td><td>schody po 50 VU až na 400, kratší pauzy</td><td>bod zlomu</td><td class="v">21 min</td></tr>
  <tr><td>Spike</td><td>10 → za 10 s 300 VU na 1 min → zpět 10</td><td>výkyv a zotavení</td><td class="v">6,5 min</td></tr>
  <tr><td>Soak</td><td>30 VU konstantně</td><td>hromadící se problémy</td><td class="v">60 min</td></tr>
</table>
<p class="chip" style="left:128px;top:800px">75 % zákazníci, 18 % dodavatelé, 7 % admini, pauza 1–3 s, před každým scénářem čistá DB</p>`,
    notes: `Všech pět scénářů v k6 má ==stejné chování uživatelů==: hlavně zákazníci, kteří prohlížejí a objednávají, mezi kroky pauza. Liší se jen počtem uživatelů, ==od pěti v baseline po čtyři sta ve stressu==. ==Před každým scénářem čistá databáze.== [VU = virtuální uživatel, jeden simulovaný člověk, který opakovaně prochází scénář. Pauza 1–3 s mezi kroky napodobuje čtení stránky, bez ní by jeden VU posílal požadavky nepřetržitě. Poměr rolí odpovídá realitě: většina lidí nakupuje. Čistá DB = před každým scénářem stejná výchozí data, aby šly scénáře porovnat. Baseline 5 VU je klidový stav pro srovnání, load 50 VU očekávaný provoz, stress do 400 VU je přes dvojnásobek limitu 150 procesů Apache.]`,
  },

  {
    id: 'vysledky',
    cls: 'paper',
    section: '02 Zátěž',
    tr: 'slide',
    sec: 29,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Výsledky | odezva u klienta (k6)</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Do 50 uživatelů beze změny, pak timeouty</h2>
<table class="tbl" style="left:128px;top:320px;width:1664px">
  <tr><th style="width:250px">Scénář</th><th style="width:250px">Požadavků</th><th style="width:220px">P50</th><th style="width:250px">P95</th><th>Výsledek</th></tr>
  <tr><td>Baseline</td><td class="v"><span data-count>1170</span></td><td class="v"><span data-count>4,6</span> ms</td><td class="v"><span data-count>14,7</span> ms</td><td class="teal">0 chyb</td></tr>
  <tr><td>Load</td><td class="v"><span data-count>16535</span></td><td class="v"><span data-count>4,6</span> ms</td><td class="v"><span data-count>15,1</span> ms</td><td class="teal">0 chyb</td></tr>
  <tr><td>Stress</td><td class="v"><span data-count>187092</span></td><td class="v"><span data-count>4,0</span> ms</td><td class="v"><span data-count>20,7</span> ms</td><td class="plum">2 673 timeoutů (1,4 %)</td></tr>
  <tr><td>Spike</td><td class="v"><span data-count>9496</span></td><td class="v"><span data-count>4,4</span> ms</td><td class="v"><span data-count>4710</span> ms</td><td class="plum">263 timeoutů (2,8 %)</td></tr>
  <tr><td>Soak</td><td class="v"><span data-count>65502</span></td><td class="v"><span data-count>4,6</span> ms</td><td class="v"><span data-count>13,8</span> ms</td><td class="teal">0 chyb za hodinu</td></tr>
</table>
<p class="body" data-step="1" style="left:128px;top:800px;width:1664px"><span class="mark">Ve všech scénářích 0× HTTP 5xx.</span> Aplikace nespadla, požadavky se k ní jen nedostaly.</p>`,
    notes: `Z pohledu uživatele: ==baseline i load mají medián 4,6 milisekundy==, desetkrát víc lidí nic nezměnilo, a hodina soaku proběhla bez zpomalení. Timeouty jen ve stressu a spiku. [KLIK] A ==nikde ani jedna 5xx: požadavky se k aplikaci jen nedostaly.== [P50 = medián, polovina požadavků je rychlejší. P95 = 95 % požadavků je rychlejších, zbylých 5 % je pomalý ocas. Čísla v tabulce jsou z k6, tedy jak to viděl uživatel včetně čekání ve frontě. Proto má spike P95 4,7 s, i když na serveru byla P95 jen 46 ms. Timeout = k6 čekal 30 s a požadavek vzdal.]`,
  },

  {
    id: 'stopy',
    cls: 'paper',
    section: '02 Zátěž',
    tr: 'slide',
    sec: 39,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Baseline a load | co ukázal monitoring</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Tři stopy ještě před stress testem</h2>
<div class="panel" style="left:128px;top:320px;width:530px;height:360px">
  <p class="n">N+1</p>
  <p class="display" style="font-size:110px;line-height:1;margin-top:20px"><span data-count>18</span>–<span data-count>23</span></p>
  <p class="small" style="margin-top:18px">SQL dotazů na jeden výpis objednávek. Ostatní endpointy 3.</p>
</div>
<div class="panel" style="left:695px;top:320px;width:530px;height:360px">
  <p class="n">přihlášení</p>
  <p class="display" style="font-size:110px;line-height:1;margin-top:20px"><span data-count>46</span> ms</p>
  <p class="small" style="margin-top:18px">bcrypt, dvacetkrát dražší než běžný požadavek.</p>
</div>
<div class="panel" style="left:1262px;top:320px;width:530px;height:360px">
  <p class="n">procesy Apache</p>
  <p class="display plum" style="font-size:110px;line-height:1;margin-top:20px"><span data-count>53</span>/150</p>
  <p class="small" style="margin-top:18px">obsazených při 50 VU, přitom CPU webu jen 5–17 %.</p>
</div>
<p class="italic" data-step="1" style="left:128px;top:760px;width:1664px;font-size:56px;line-height:1.15;border-left:6px solid ${C.plum};padding-left:36px">Hypotéza: kolem 150 uživatelů dojdou procesy Apache dřív než procesor.</p>`,
    notes: `Monitoring ukázal už v load testu tři stopy. ==N+1 u výpisu objednávek==, ==přihlášení za 46 milisekund== kvůli bcryptu, a hlavně ==53 obsazených procesů Apache při padesáti uživatelích, ale procesor do sedmnácti procent==. Keep-alive spojení drží celý proces a Apache jich má sto padesát. [KLIK] Hypotéza: ==u sto padesáti uživatelů dojdou procesy dřív než procesor==. [N+1 = jeden dotaz na seznam a pak jeden dotaz na každou položku zvlášť, místo jednoho dotazu na všechno. bcrypt = algoritmus pro ukládání hesel, záměrně pomalý, aby se hesla nedala rychle hádat. Keep-alive = spojení zůstane po odpovědi otevřené pro další požadavky. Apache v režimu prefork má na každé otevřené spojení jeden proces, i když uživatel zrovna nic nedělá. Limit je MaxRequestWorkers 150.]`,
  },

  {
    id: 'stress',
    cls: 'paper',
    section: '02 Zátěž',
    tr: 'slide',
    sec: 53,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Stress test | 6. 12. 12:28–12:49</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Strop ~175 req/s při 150 uživatelích</h2>
<svg aria-label="Propustnost serveru podle počtu uživatelů: 58, 115 a 166 požadavků za sekundu při 50, 100 a 150 uživatelích, pak se zastaví na 170 až 178 až do 428 uživatelů" style="left:128px;top:300px" width="1664" height="520" viewBox="0 0 1664 520">
  ${stressGrid}
  <polyline class="draw" style="--len:1800" points="${stressLine}" fill="none" stroke="${C.teal}" stroke-width="5" stroke-linejoin="round"/>
  ${stressDots}
  <text x="20" y="34" fill="${C.muted}" font-size="19" ${MONO}>REQ/S NA SERVERU</text>
  <text x="1620" y="34" text-anchor="end" fill="${C.muted}" font-size="19" ${MONO}>VODOROVNĚ: VIRTUÁLNÍ UŽIVATELÉ →</text>
</svg>
<svg data-step="1" aria-label="Svislá čára u 150 uživatelů: obsazeno všech 150 procesů Apache" style="left:128px;top:300px" width="1664" height="520" viewBox="0 0 1664 520">
  <line x1="${sx(150)}" y1="40" x2="${sx(150)}" y2="470" stroke="${C.plum}" stroke-width="4" stroke-dasharray="10 8"/>
  <text x="${sx(150) + 16}" y="70" fill="${C.plum}" font-size="22" font-weight="600" ${MONO}>150/150 PROCESŮ APACHE, CPU JEN 38 %</text>
</svg>
<p class="body" data-step="2" style="left:128px;top:860px;width:1664px"><span class="mark">Server: 0× 5xx, P95 11 ms.</span> Klient: <b class="plum">2 673 timeoutů</b>. Fronta před Apachem není v trasách vidět.</p>`,
    notes: `A to se potvrdilo. Propustnost roste a ==u sto padesáti uživatelů se zastaví kolem sto sedmdesáti pěti požadavků za sekundu==, i když uživatelů přibývá. ==Maximální udržitelná zátěž je tedy asi sto padesát souběžných uživatelů.== [KLIK] Všech ==sto padesát procesů je obsazených, procesor na 38 procentech==. Výkon to není. [KLIK] A nejdůležitější: ==server nezaznamenal žádnou chybu, k6 přitom 2 673 timeoutů==. Požadavek čekající ve frontě Apache se do PHP nedostane, takže ==ho trasy nevidí==. [CPU 38 % je v měřítku Dockeru, kde 100 % = 1 jádro a web má 2 jádra (max 200 %). Využitá byla tedy zhruba pětina výkonu. Proč server timeouty nevidí: požadavek čeká ve frontě spojení Apache, a když se procesy neuvolní do 30 s, klient ho vzdá. Do PHP se vůbec nedostane, takže pro něj nevznikne span ani log. 2 673 timeoutů ze 187 092 požadavků = 1,4 %. Náprava: kratší KeepAliveTimeout, víc procesů (paměti je dost, 338 MB z 1 GB) nebo mpm_event s PHP-FPM.]`,
  },

  {
    id: 'spike',
    cls: 'dark',
    section: '02 Zátěž',
    tr: 'zoom',
    sec: 31,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Spike test | 10 → 300 → 10 uživatelů</p>
<h2 class="title" style="left:128px;top:196px;width:1664px;color:${C.onDark}">Náraz zvládnutý, přihlášení ne</h2>
<svg aria-label="P95 na serveru po 30 s: před nárazem 5 ms, při nárazu 491 ms, pak 46, 16 a znovu 5 ms" style="left:128px;top:330px" width="900" height="400" viewBox="0 0 900 400">
  <line x1="20" y1="330" x2="880" y2="330" stroke="${C.onDarkMuted}" stroke-opacity=".6" stroke-width="2"/>
  ${spikeBars}
  <text x="20" y="380" fill="${C.onDarkMuted}" font-size="19" ${MONO}>P95 NA SERVERU V MS, JEDEN SLOUPEC = 30 S</text>
</svg>
<div style="left:1100px;top:330px;width:692px;display:flex;flex-direction:column;gap:36px">
  <div><p class="display amber" style="font-size:96px;line-height:1"><span data-count>711</span> ms</p><p class="small muted" style="margin-top:6px">P95 přihlášení při nárazu (v klidu 50 ms)</p></div>
  <div data-step="1"><p class="display" style="font-size:96px;line-height:1;color:${C.plumLight}"><span data-count>27</span> %</p><p class="small muted" style="margin-top:6px">přihlášení skončilo timeoutem, CPU webu 163 %</p></div>
  <div data-step="2"><p class="display" style="font-size:96px;line-height:1;color:${C.onDark}">&lt; <span data-count>60</span> s</p><p class="small muted" style="margin-top:6px">zotavení na úroveň baseline</p></div>
</div>`,
    notes: `Ve spiku skočí uživatelé za deset sekund na tři sta a ==všichni se naráz přihlašují==. [KLIK] Přihlášení trvá ==místo padesáti milisekund sedm set==, procesor je na 163 procentech a ==čtvrtina přihlášení skončí timeoutem==. [KLIK] Ale ==do minuty je odezva zpátky==. [Graf: není to histogram. Každý sloupec je jedno 30sekundové okno (12:51 až 12:56:30), výška = P95 odezvy na serveru. Čtvrtý sloupec 491 ms je náraz ve 12:52:30, pak 46 ms, 16 ms a od 12:54 zase kolem 5 ms. CPU 163 % je ze 200 % (2 jádra), tedy skoro obě jádra: 290 přihlášení × 46 ms bcryptu ≈ 13 s práce procesoru během 10 s náběhu. Ve stressu tohle nenastalo, protože uživatelé přibývali postupně a každý se přihlásí jen jednou. Sonda /health zasažená nebyla, protože si od začátku drží vlastní spojení.]`,
  },

  {
    id: 'd3',
    cls: 'dark',
    section: 'Část 03',
    tr: 'wipe',
    sec: 5,
    html: divider('03', 'Fuzzing', 'RESTler, deset tisíc rozbitých požadavků a jedna chyba, kterou zakryl úklid.'),
    notes: `A třetí část, fuzzing.`,
  },

  {
    id: 'restler',
    cls: 'paper',
    section: '03 Fuzzing',
    tr: 'slide',
    sec: 40,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">RESTler 9.3 | konfigurace</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Pokrytí z 9 na 19 operací z 21</h2>
<p class="chip" style="left:128px;top:310px">compile → test → fuzz-lean → fuzz 30 min</p>
<p class="display teal" style="left:128px;top:400px;width:620px;font-size:200px;line-height:1"><span data-count>19</span>/21</p>
<p class="small muted" style="left:128px;top:620px;width:620px">operací úspěšně zavoláno v režimu test (2 vyřazeny záměrně), na začátku 9/21</p>
<table class="tbl" style="left:820px;top:400px;width:972px">
  <tr><th style="width:470px">Problém prvního běhu</th><th>Úprava</th></tr>
  <tr><td>product_id nenapojen na {productId}</td><td>anotace závislostí</td></tr>
  <tr><td>logout zneplatnil token → 401</td><td>vyřazení operace</td></tr>
  <tr><td>registrace podruhé 409</td><td>create_once</td></tr>
  <tr><td>limit=0 → 400</td><td>vlastní slovník hodnot</td></tr>
</table>`,
    notes: `RESTler od Microsoftu si z OpenAPI vygeneruje gramatiku a skládá posloupnosti požadavků s nesmyslnými daty. Nejdřív jsem pustil ==základní fuzz-lean==, pak ==půl hodiny hlubšího fuzzingu se závislostmi mezi operacemi==. ==První test pokryl jen 9 z 21 operací==, chyba byla v mém popisu, ne v API. Po doplnění slovníku a závislostí ==19 z 21==, dvě jsem vyřadil záměrně. [Kdyby se ptali proč: logout by zneplatnil token fuzzeru a všechno další by skončilo na 401. Smazání uživatele by odstranilo testovací účet dřív, než se na něm otestuje čtení a úprava (při úklidu na konci se stejně zavolá, 31× bez 5xx). Obě operace pokrývá tools/api_e2e.py, 94 kontrol všech operací.] [Pojmy: gramatika = RESTlerem vygenerovaný popis, jak sestavit každý požadavek a odkud vzít hodnoty. Slovník = platné hodnoty pro parametry (e-mail, telefon, limit=10), jinak by skoro vše skončilo na validaci. Anotace = ruční doplnění závislostí, které RESTler nepoznal sám (product_id z odpovědi patří do {productId} v cestě). fuzz-lean = každá operace jednou se všemi checkery, fuzz = dlouhý běh s posloupnostmi operací.]`,
  },

  {
    id: 'fuzzing',
    cls: 'paper',
    section: '03 Fuzzing',
    tr: 'slide',
    sec: 42,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Průběh fuzzingu | 7. 12., 30 minut</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">10 140 požadavků, žádná 5xx</h2>
<svg aria-label="Odpovědi API během fuzzingu: 400 šest tisíc stokrát, 200, 201, 422, 404, 403, 401, 414, 204 a chyba serveru 5xx nula" style="left:128px;top:320px" width="900" height="450" viewBox="0 0 900 450">${codeBars}</svg>
<div class="panel" style="left:1100px;top:320px;width:692px;height:200px">
  <p class="n">4xx = odmítnutí nesmyslu</p>
  <p class="small" style="margin-top:14px">Rozbitá data, neexistující produkt, cizí objednávka. Očekávané odpovědi.</p>
</div>
<div class="panel" data-step="1" style="left:1100px;top:550px;width:692px;height:220px">
  <p class="n">4 nálezy RESTleru</p>
  <p class="small" style="margin-top:14px">…/products/1<b>?injected_query_string=123</b> vrací 200. API ignoruje neznámé parametry: návrhové rozhodnutí, ne chyba.</p>
</div>`,
    notes: `==Třicet minut, deset tisíc požadavků, ani jedna 5xx==, a ==odezva ani prostředky se nezměnily==: P95 na serveru 6,5 milisekundy, procesor webu v průměru dvě procenta. Většina odpovědí jsou 400, protože RESTler data rozbíjí, a ==to je správné odmítnutí, ne chyba==. [KLIK] Jeho čtyři nálezy jsou stejné: ==API ignoruje neznámý parametr v URL==. To je návrhové rozhodnutí, ne chyba. [422 = objednávka neexistujícího produktu (RESTler produkt nejdřív smazal a pak ho zkusil objednat). 414 = příliš dlouhá URL, odmítne ji už Apache. Nález InvalidDynamicObject: API ignoruje neznámé parametry v URL a vrátí 200. To dělá většina REST API, proto to beru jako návrhové rozhodnutí. Šlo by to změnit na 400 u neznámých parametrů. CPU webu během fuzzingu průměr 2 %, max 39 %, RAM 40–44 MB.]`,
  },

  {
    id: 'chyby',
    cls: 'paper',
    section: '03 Fuzzing',
    tr: 'slide',
    sec: 117,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Nalezené chyby a reprodukce</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Dvě chyby, o kterých jsem nevěděl</h2>
<div class="panel" style="left:128px;top:320px;width:808px;height:470px">
  <p class="n plum">fail: fuzzing + kontrola dat</p>
  <p class="title" style="font-size:44px;margin-top:14px">Smazání produktu vymaže položky starých objednávek</p>
  <p class="small" style="margin-top:20px">Cizí klíč <b>ON DELETE CASCADE</b>. Přerušený fuzzing: 10 objednávek bez položek. Plný běh: 0, protože úklid RESTleru je smazal.</p>
  <p class="chip" style="margin-top:22px">produkt → objednávka → DELETE 204 → 150 Kč, items: []</p>
</div>
<div class="panel" data-step="1" style="left:984px;top:320px;width:808px;height:470px">
  <p class="n plum">fail: čtení kódu</p>
  <p class="title" style="font-size:44px;margin-top:14px">catch (PDOException) v modelu Order nic nechytí</p>
  <p class="small" style="margin-top:20px">Soubor je v namespace a chybí <b>use PDOException</b>. Při chybě DB se neprovede rollback, klient dostane 500.</p>
</div>
<p class="body" data-step="2" style="left:128px;top:850px;width:1664px">K tomu výkon: <b>strop 150 uživatelů</b>, <b>hromadné přihlášení</b> a <b>N+1</b> u výpisu objednávek.</p>`,
    notes: `Skutečnou chybu našla až ==kontrola dat: po přerušeném fuzzingu deset objednávek bez položek==. Po plném běhu nula, protože ==RESTler po sobě uklidil==. Příčina je kaskádové mazání, ukážu to. [Ukázka asi 60 s, produkt a objednávka připravené předem, Swagger přihlášený jako admin. PowerShell: šipka nahoru, Enter → 0. Swagger: Execute u DELETE /products/{productId} → 204. Swagger: Execute u GET /orders/{orderId} → total_price 150, items prázdné. PowerShell: znovu → 1.] Kontrola nula. Smažu produkt, ==API vrátí 204==. A teď ta objednávka: ==cena pořád sto padesát korun, ale položky prázdné==. Kontrola teď hlásí jedna. [KLIK] Druhou chybu jsem našel v kódu: ==catch na PDOException nic nechytí==, chybí import, takže se neprovede rollback. [KLIK] K tomu tři výkonové problémy z předchozí části. [ON DELETE CASCADE = při smazání produktu databáze sama smaže i řádky, které na něj odkazují (položky objednávek). Úklid (GC) RESTleru na konci smaže objekty, které vytvořil, včetně objednávek, proto po plném běhu chyba zmizela. Druhá chyba: soubor je v namespace App\\Models, takže PDOException bez use se hledá jako App\\Models\\PDOException, která neexistuje, a catch nic nezachytí. Oprava: ON DELETE RESTRICT nebo soft delete produktu a 409 v API; u výjimky doplnit use PDOException.]`,
  },

  {
    id: 'monitoring-pomohl',
    cls: 'dark',
    section: 'Závěr',
    tr: 'slide',
    sec: 29,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Jak monitoring pomohl</p>
<h2 class="title" style="left:128px;top:196px;width:1664px;color:${C.onDark}">Bez monitoringu bych viděl jen „je to pomalé“</h2>
<div class="panel" style="left:128px;top:330px;width:808px;height:230px"><p class="n">spany SQL → N+1</p><p class="small" style="margin-top:12px">18–23 dotazů na výpis objednávek už při 5 uživatelích, dřív než se to projevilo na odezvě.</p></div>
<div class="panel" style="left:984px;top:330px;width:808px;height:230px"><p class="n">procesy vs. CPU → příčina</p><p class="small" style="margin-top:12px">150/150 procesů při 38 % CPU: přidávat výkon by nepomohlo.</p></div>
<div class="panel" style="left:128px;top:590px;width:808px;height:230px"><p class="n">trace_id → konkrétní požadavek</p><p class="small" style="margin-top:12px">Chyba z k6 nebo z API se dohledá v Discover i s jejími SQL dotazy a logem.</p></div>
<div class="panel" data-step="1" style="left:984px;top:590px;width:808px;height:230px"><p class="n" style="color:${C.plumLight}">slepé místo: fronta</p><p class="small" style="margin-top:12px">Timeouty ve frontě Apache server nevidí. Měřit se musí aplikace, webový server i klient.</p></div>`,
    notes: `==Monitoring neřekl jen že, ale proč==: spany SQL ukázaly N+1, procesy proti procesoru ukázaly, že ==víc výkonu by nepomohlo==, a trace_id vedlo ke konkrétnímu požadavku. [KLIK] ==Frontu před aplikací ale neviděl==, proto se musí měřit ==server i klient==. [Slepé místo = fronta spojení před Apachem. Požadavek, který v ní čeká, ještě není v aplikaci, takže ho trasy nezaznamenají. Odhalí ho jen metrika obsazených procesů Apache (150/150) a měření na straně klienta (k6).]`,
  },

  {
    id: 'limity',
    cls: 'paper',
    section: 'Závěr',
    tr: 'slide',
    sec: 27,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Limity testování a návrhy na zlepšení</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Čemu z čísel věřit a co opravit</h2>
<div class="panel" style="left:128px;top:320px;width:700px;height:520px">
  <p class="n">limity</p>
  <p class="small" style="margin-top:16px"><b>Jeden notebook:</b> k6, aplikace i Elasticsearch (2,8 GB RAM) sdílejí stroj. Absolutní čísla nejsou produkční, poměry a bod zlomu ano.</p>
  <p class="small" style="margin-top:16px"><b>Výchozí Apache:</b> strop 150 je vlastnost konfigurace.</p>
  <p class="small" style="margin-top:16px"><b>Rozsah:</b> syntetický provoz, fuzzing 30 min, soak 60 min.</p>
</div>
<table class="tbl" data-step="1" style="left:880px;top:320px;width:912px">
  <tr><th style="width:80px">#</th><th>Co bych opravil</th></tr>
  <tr><td class="plum">1</td><td>ON DELETE RESTRICT / soft delete, API vrátí 409</td></tr>
  <tr><td class="plum">2</td><td>doplnit use PDOException + test rollbacku</td></tr>
  <tr><td>3</td><td>mpm_event + PHP-FPM, kratší keep-alive</td></tr>
  <tr><td>4</td><td>položky objednávek jedním dotazem (54 → 3)</td></tr>
  <tr><td>5</td><td>rate limiting přihlášení, obnova tokenu</td></tr>
</table>`,
    notes: `Limity: ==vše běželo na jednom notebooku==, takže platí poměry a bod zlomu, ne absolutní čísla. [KLIK] Opravil bych ==nejdřív obě chyby v kódu==, pak ==Apache v režimu event s PHP-FPM== a položky objednávek jedním dotazem. [Jeden notebook = k6, aplikace i monitoring si berou stejný procesor, takže absolutní čísla (175 req/s) platí jen tady. Platí ale poměry a příčina stropu. mpm_event = režim Apache, kde nečinné spojení nedrží proces. PHP-FPM = PHP běží ve vlastní skupině procesů, ne uvnitř Apache.]`,
  },

  {
    id: 'zaver',
    cls: 'dark',
    head: false,
    tr: 'zoom',
    sec: 22,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Závěr</p>
<h1 class="display" data-split style="left:124px;top:220px;width:1664px;font-size:110px;line-height:1.05">Aplikace drží. Server a&nbsp;data ne.</h1>
<div style="left:128px;top:560px;width:1664px;display:grid;grid-template-columns:repeat(4,1fr);gap:40px">
  <div><p class="display amber" style="font-size:80px;line-height:1"><span data-count>0</span>× 5xx</p><p class="small muted" style="margin-top:8px">ve všech testech</p></div>
  <div><p class="display amber" style="font-size:80px;line-height:1"><span data-count>150</span> VU</p><p class="small muted" style="margin-top:8px">bod zlomu: procesy Apache</p></div>
  <div><p class="display amber" style="font-size:80px;line-height:1"><span data-count>2</span> chyby</p><p class="small muted" style="margin-top:8px">v kódu a v datech</p></div>
  <div><p class="display amber" style="font-size:80px;line-height:1"><span data-count>3</span> strany</p><p class="small muted" style="margin-top:8px">měření: aplikace, server, klient</p></div>
</div>
<p class="italic" style="left:128px;top:880px;width:1664px;font-size:56px;color:${C.onDark}">Děkuji za pozornost.</p>`,
    notes: `Shrnuto: ==nula odpovědí 5xx ve všech testech==, limity jsou v konfiguraci serveru a v integritě dat. A z monitoringu si odnáším, že ==jedna strana nestačí==. Děkuju, rád odpovím na otázky.`,
  },
];
