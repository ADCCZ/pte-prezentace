// Obsah prezentace. Každý slide:
//   id, cls ('paper' | 'dark'), section (hlavička), tr (přechod při vstupu: 'slide' | 'wipe' | 'zoom'),
//   head (false = bez hlavičky), sec (časový odhad v s), html, notes.
// [KLIK] v poznámkách = další krok (šipka / mezerník). [UKÁZKA …] = co v tu chvíli udělat (neříká se nahlas).
// Všechna čísla pocházejí z měření 6.–7. 12. 2026 (k6/results, VYSLEDKY.md v repozitáři semestrálky).

const C = {
  ink: '#1E293B',
  paper: '#F8FAFC',
  teal: '#1E40AF',
  tealSoft: '#DBEAFE',
  plum: '#DC2626',
  plumSoft: '#FEE2E2',
  plumLight: '#F87171',
  amber: '#F97316',
  line: '#E2E8F0',
  muted: '#64748B',
  onDark: '#F1F5F9',
  onDarkMuted: '#94A3B8',
};
const MONO = `font-family="IBM Plex Mono, monospace"`;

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
    return `<rect x="${x}" y="${330 - h}" width="48" height="${h}" rx="4" fill="${hot ? C.plumLight : C.amber}"/>` +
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
      (w > 0 ? `<rect x="70" y="${y + 6}" width="${w.toFixed(0)}" height="28" rx="4" fill="${col}"/>` : '') +
      `<text x="${(80 + w).toFixed(0)}" y="${y + 27}" fill="${c === '5xx' ? C.plum : C.ink}" font-size="20" ${c === '5xx' ? 'font-weight="700"' : ''} ${MONO}>${n.toLocaleString('cs-CZ').replace(/\s/g, ' ')}</text>`;
  })
  .join('');

// předěl kapitoly
const divider = (n, title, sub) => `
<p class="display" aria-hidden="true" style="right:96px;top:150px;width:900px;text-align:right;font-size:560px;color:transparent;-webkit-text-stroke:3px rgba(249,115,22,.55);letter-spacing:-20px">${n}</p>
<p class="kicker" style="left:128px;top:330px;width:900px">Část ${n} ze 03</p>
<h1 class="display" data-split style="left:124px;top:390px;width:1300px;font-size:150px">${title}</h1>
<p class="body muted" style="left:128px;top:${title.includes('<br>') ? 730 : 600}px;width:1000px">${sub}</p>`;

const box = (x, y, w, h, title, sub, fill, stroke, txt = C.ink) => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}" stroke="${stroke}" stroke-width="3"/>
  <text x="${x + 24}" y="${y + 44}" fill="${txt}" font-size="28" font-weight="600" ${MONO}>${title}</text>
  ${sub.map((s, i) => `<text x="${x + 24}" y="${y + 82 + i * 30}" fill="${txt === C.ink ? C.muted : C.onDarkMuted}" font-size="21" ${MONO}>${s}</text>`).join('')}`;

// --- slidy -----------------------------------------------------------------

export const slides = [
  {
    id: 'cover',
    cls: 'dark',
    head: false,
    sec: 30,
    html: `
<svg aria-label="Propustnost serveru roste s počtem uživatelů a od 150 uživatelů se zastaví" style="left:0;top:0" width="1920" height="1080" viewBox="0 0 1920 1080">
  <line x1="1060" y1="560" x2="1060" y2="968" stroke="${C.plumLight}" stroke-width="3" stroke-dasharray="10 9"/>
  <text x="1080" y="590" fill="${C.plumLight}" font-size="22" letter-spacing="1.5" ${MONO}>150 PROCESŮ APACHE</text>
  <polyline class="draw" style="--len:2000" points="64,960 560,830 1060,700 1300,692 1600,688 1880,684" fill="none" stroke="${C.amber}" stroke-width="5" stroke-linejoin="round"/>
  <g stroke="${C.onDarkMuted}" stroke-opacity=".6" stroke-width="2" fill="none">
    <polyline points="64,600 64,968 1880,968"/>
    <polyline points="56,614 64,600 72,614"/>
    <polyline points="1866,960 1880,968 1866,976"/>
  </g>
  <text transform="translate(48 960) rotate(-90)" fill="${C.onDarkMuted}" font-size="19" letter-spacing="1.5" ${MONO}>REQ/S →</text>
  <text x="1880" y="952" text-anchor="end" fill="${C.onDarkMuted}" font-size="19" letter-spacing="1.5" ${MONO}>UŽIVATELÉ →</text>
  <text x="1880" y="670" text-anchor="end" fill="${C.amber}" font-size="22" letter-spacing="1.5" ${MONO}>~175 REQ/S A DÁL NIC</text>
</svg>
<div class="brand" style="left:128px;top:96px"><svg viewBox="0 0 16 16" aria-hidden="true"><defs><linearGradient id="cupg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F97316"/><stop offset="1" stop-color="#EA580C"/></linearGradient></defs><path fill="url(#cupg)" fill-rule="evenodd" d="M.5 6a.5.5 0 0 0-.488.608l1.652 7.434A2.5 2.5 0 0 0 4.104 16h5.792a2.5 2.5 0 0 0 2.44-1.958l.131-.59a3 3 0 0 0 1.3-5.854l.221-.99A.5.5 0 0 0 13.5 6H.5ZM13 12.5a2.010 2.010 0 0 1-.316-.025l.867-3.898A2.001 2.001 0 0 1 13 12.5Z"/><path fill="url(#cupg)" d="M4.4.8 4.2 1.1c-.2.3-.4.6-.4.8 0 .3.3.6.6 1 .3.4.6.8.6 1.3 0 .5-.4 1.1-.8 1.6a.5.5 0 0 1-.8-.6c.3-.4.5-.8.5-1 0-.2-.2-.5-.5-.9C3.1 2.9 3 2.4 3 1.5c0-.6.5-1.2.6-1.4A.5.5 0 0 1 4.4.8Zm3 0-.2.3c-.2.3-.4.6-.4.8 0 .3.3.6.6 1 .3.4.6.8.6 1.3 0 .5-.4 1.1-.8 1.6a.5.5 0 0 1-.8-.6c.3-.4.5-.8.5-1 0-.2-.2-.5-.5-.9C6.1 2.9 6 2.4 6 1.5c0-.6.5-1.2.6-1.4A.5.5 0 0 1 7.4.8Zm3 0-.2.3c-.2.3-.4.6-.4.8 0 .3.3.6.6 1 .3.4.6.8.6 1.3 0 .5-.4 1.1-.8 1.6a.5.5 0 0 1-.8-.6c.3-.4.5-.8.5-1 0-.2-.2-.5-.5-.9C9.1 2.9 9 2.4 9 1.5c0-.6.5-1.2.6-1.4A.5.5 0 0 1 10.4.8Z"/></svg><span>Délicious</span></div>
<p class="kicker" style="left:128px;top:196px;width:1400px">2. samostatná práce · KIV/PTE Pokročilé testování · ZČU FAV</p>
<h1 class="display" data-split style="left:122px;top:246px;width:1600px;font-size:150px">Délicious pod zátěží</h1>
<p class="italic" style="left:128px;top:404px;width:1500px;font-size:60px;line-height:1.1"><span class="grad">monitoring, zátěž a fuzzing</span></p>
<p class="body" style="left:128px;top:500px;width:900px;color:${C.onDarkMuted}">OpenTelemetry a Kibana, pět scénářů v k6 a RESTler nad vlastní webovou aplikací.</p>
<p class="label" style="left:128px;top:990px;width:800px;color:${C.onDark}">Oldřich Jan Švehla</p>
<p class="label right" style="left:992px;top:990px;width:800px">16. 12. 2026</p>`,
    notes: `[UKÁZKA: před začátkem běží docker compose up -d a v prohlížeči jsou otevřené záložky Load, Stress, Spike, Fuzzing a Swagger.] Dobrý den, jmenuju se Oldřich Jan Švehla. Ve druhé samostatné práci jsem testoval aplikaci, kterou znám zevnitř – ==svou semestrálku z KIV/WEB, rozvoz jídla Délicious==. Poslal jsem na ni ==skoro tři sta tisíc požadavků==, z toho přes deset tisíc z fuzzeru, který data schválně rozbíjí. Ukážu, kde se aplikace láme, co mi o tom řekl monitoring, a ==dvě chyby, o kterých jsem jako autor neměl tušení==.`,
  },

  {
    id: 'teze',
    cls: 'paper',
    section: 'Výsledek v kostce',
    tr: 'slide',
    sec: 25,
    html: `
<div class="panel" style="left:128px;top:150px;width:808px;height:520px">
  <p class="n">01 · STABILITA</p>
  <p class="title" style="font-size:56px;margin-top:14px">Aplikace nespadla ani jednou.</p>
  <p class="display teal" style="font-size:150px;line-height:1;margin-top:40px"><span data-count>0</span>× 5xx</p>
  <p class="small" style="margin-top:30px">Ve všech pěti zátěžových scénářích i ve 30 minutách fuzzingu.</p>
</div>
<div class="panel" style="left:984px;top:150px;width:808px;height:520px">
  <p class="n">02 · LIMITY</p>
  <p class="title plum" style="font-size:56px;margin-top:14px">Láme se jinde.</p>
  <p class="body" style="margin-top:40px"><b>Konfigurace serveru:</b> strop ~150 souběžných uživatelů, i když procesor má rezervu.</p>
  <p class="body" style="margin-top:24px"><b>Integrita dat:</b> smazání produktu potichu mění staré objednávky.</p>
</div>
<p class="italic" data-step="1" style="left:128px;top:760px;width:1664px;font-size:72px;line-height:1.1">Aplikace drží. <span class="plum">Nedrží server a data.</span></p>`,
    notes: `Nejdřív, kam mířím. ==Aplikace během všech testů ani jednou nespadla== – nula odpovědí 5xx. Její limity jsou jinde: v ==konfiguraci webového serveru==, který při zhruba sto padesáti uživatelích přestane přijímat další, a v ==integritě dat==. [KLIK] Zkrátka: aplikace drží, nedrží server a data. Teď postupně, jak jsem na to přišel.`,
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
    section: '01 · Aplikace a monitoring',
    tr: 'slide',
    sec: 40,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Testovaná aplikace</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Délicious: PHP, MVC, Twig, MariaDB</h2>
<p class="body" style="left:128px;top:320px;width:700px">Zákazník objedná jídlo z restaurace, dodavatel spravuje nabídku a vyřizuje objednávky, admin schvaluje dodavatele.</p>
<p class="body" style="left:128px;top:520px;width:700px">Původně čistě webová aplikace. <b>REST API jsem dopsal</b>, protože bez popisu API nejde použít RESTler.</p>
<p class="chip" style="left:128px;top:740px">111 uživatelů · 300 produktů · 1 000 objednávek</p>
<table class="tbl" style="left:900px;top:320px;width:892px">
  <tr><th style="width:420px">REST API /api/v1</th><th>operace</th></tr>
  <tr><td>Přihlášení (Bearer token)</td><td style="font-family:IBM Plex Mono,monospace;font-size:24px">register · login · logout</td></tr>
  <tr><td>Produkty (CRUD)</td><td style="font-family:IBM Plex Mono,monospace;font-size:24px">GET POST PUT PATCH DELETE</td></tr>
  <tr><td>Objednávky + stavový automat</td><td style="font-family:IBM Plex Mono,monospace;font-size:24px">GET POST PATCH DELETE</td></tr>
  <tr><td>Uživatelé (admin)</td><td style="font-family:IBM Plex Mono,monospace;font-size:24px">GET PATCH DELETE</td></tr>
  <tr><td>Validace, chyby s trace_id</td><td style="font-family:IBM Plex Mono,monospace;font-size:24px">400 401 403 404 409 422</td></tr>
</table>
<p class="small muted" style="left:900px;top:820px;width:892px">21 operací · OpenAPI 3.0 · Swagger UI na /api-docs.html</p>`,
    notes: `Délicious je PHP aplikace – vlastní MVC, šablony Twig a MariaDB. Zákazník objedná jídlo, dodavatel spravuje nabídku a admin schvaluje dodavatele. ==Žádné API původně neměla==, a protože RESTler bez popisu API nejde použít, dopsal jsem ==API s jednadvaceti operacemi==. Validace je striktní: text místo ceny dostane 400, návrat dokončené objednávky do stavu pending 409. A ==každá chyba vrací trace_id== – k tomu se ještě vrátím.`,
  },

  {
    id: 'architektura',
    cls: 'paper',
    section: '01 · Aplikace a monitoring',
    tr: 'slide',
    sec: 45,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Architektura · vše v Dockeru</p>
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
  <text x="560" y="12" fill="${C.teal}" font-size="19" ${MONO}>průběh zátěže k6 (OTLP)</text>
  <text x="812" y="200" fill="${C.teal}" font-size="19" ${MONO}>OTLP</text>
  <text x="812" y="246" fill="${C.teal}" font-size="19" ${MONO}>trasy</text>
  <text x="812" y="270" fill="${C.teal}" font-size="19" ${MONO}>+ logy</text>
  <text x="826" y="530" fill="${C.teal}" font-size="19" ${MONO}>metriky: CPU/RAM kontejnerů,</text>
  <text x="826" y="556" fill="${C.teal}" font-size="19" ${MONO}>procesy Apache, vlákna DB</text>
  <text x="626" y="378" fill="${C.muted}" font-size="19" ${MONO}>SQL</text>
  ${box(0, 60, 300, 120, 'k6 2.3', ['generátor zátěže', '(Windows)'], C.ink, C.ink, C.onDark)}
  ${box(0, 260, 300, 120, 'RESTler 9.3', ['fuzzer REST API', '(kontejner)'], C.ink, C.ink, C.onDark)}
  ${box(420, 120, 380, 200, 'web', ['Apache prefork, PHP 8.2', 'Délicious + REST API', 'instrumentace OTel', '2 CPU · 1 GB · 150 procesů'], '#FFFFFF', C.ink)}
  ${box(420, 420, 380, 140, 'MariaDB 10.11', ['1 CPU · 512 MB', 'max 151 spojení'], '#FFFFFF', C.ink)}
  ${box(920, 120, 340, 190, 'OTel Collector', ['contrib 0.145', 'příjem OTLP', '+ sběr metrik'], C.tealSoft, C.teal)}
  ${box(1360, 150, 304, 130, 'Elasticsearch', ['8.19 · traces,', 'logs, metrics'], C.tealSoft, C.teal)}
  ${box(1360, 400, 304, 130, 'Kibana 8.19', ['dashboard,', 'Discover'], C.tealSoft, C.teal)}
</svg>`,
    notes: `Aplikace běží v Dockeru v Apachi s PHP, ==dvě jádra a gigabajt paměti==, vedle ní MariaDB. Zátěž posílá k6 z mého Windows a RESTler z kontejneru. Zelená část je monitoring: aplikace posílá ==trasy a logy přes OpenTelemetry do Collectoru==, ten k tomu sbírá metriky – procesor a paměť kontejnerů, ==obsazené procesy Apache== a spojení databáze – a všechno ukládá do Elasticsearch. Dívám se na to v Kibaně. Zadání zmiňuje Grafanu; zvolil jsem Kibanu z cvičení, ale ==data jdou přes OpenTelemetry==, takže Grafana by šla napojit bez změny aplikace.`,
  },

  {
    id: 'monitoring',
    cls: 'paper',
    section: '01 · Aplikace a monitoring',
    tr: 'slide',
    sec: 75,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Co se měří</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Trasy, logy a metriky v jednom dashboardu</h2>
<div class="panel" style="left:128px;top:330px;width:530px;height:330px">
  <p class="n">TRASY</p>
  <p class="small" style="margin-top:16px">Každý HTTP požadavek je span (routa, metoda, kód, doba). Pod ním <b>span každého SQL dotazu</b> → počet dotazů na požadavek.</p>
</div>
<div class="panel" style="left:695px;top:330px;width:530px;height:330px">
  <p class="n">LOGY</p>
  <p class="small" style="margin-top:16px">Chyby validace, neúspěšná přihlášení, objednávky, výjimky. Propojené s trasou přes <b>trace_id</b>.</p>
</div>
<div class="panel" style="left:1262px;top:330px;width:530px;height:330px">
  <p class="n">METRIKY</p>
  <p class="small" style="margin-top:16px">CPU a RAM kontejnerů, <b>obsazené procesy Apache</b>, spojení MariaDB, virtuální uživatelé k6.</p>
</div>
<p class="chip" style="left:128px;top:720px">Provoz · Výkonnost · Prostředky · Chybovost 4xx / 5xx · Průběh zátěže</p>
<p class="body" data-step="1" style="left:128px;top:830px;width:1664px"><span class="mark">Živá ukázka v Kibaně</span> · 19 grafů, instrumentace PHP je vlastní lehká knihovna bez závislostí.</p>`,
    notes: `Měřím tři věci. ==Trasy== – každý požadavek je span s cestou, kódem a dobou, a ==pod ním span každého SQL dotazu==. ==Logy== propojené s trasou přes trace_id. A ==metriky infrastruktury==. Instrumentaci jsem napsal jako malou knihovnu bez závislostí a formát ověřil proti schématu OpenTelemetry. [KLIK] Ukážu dashboard. [UKÁZKA: záložka „Load“, sjíždět dolů.] Nahoře provoz – load test nabíhá na dvacet a pak na padesát uživatelů. [UKÁZKA: tabulka „Endpointy“, sloupec SQL/req.] Tady mě nejvíc zaujal poslední sloupec: ==u většiny endpointů tři SQL dotazy na požadavek, u výpisu objednávek skoro devatenáct.== Dál jsou prostředky a chybovost, kde jsou ==zvlášť chyby serveru 5xx a zvlášť odmítnutí 4xx==. [UKÁZKA: zpět do prezentace.]`,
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
    section: '02 · Zátěž',
    tr: 'slide',
    sec: 35,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Zátěžové scénáře · k6</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Pět scénářů, stejné chování uživatelů</h2>
<table class="tbl" style="left:128px;top:320px;width:1664px">
  <tr><th style="width:250px">Scénář</th><th style="width:780px">Průběh</th><th style="width:420px">Cíl</th><th>Délka</th></tr>
  <tr><td>Baseline</td><td>5 VU konstantně</td><td>referenční hodnoty</td><td class="v">5 min</td></tr>
  <tr><td>Load</td><td>náběh na 20 VU, drží, náběh na 50 VU, drží</td><td>očekávaný provoz</td><td class="v">14 min</td></tr>
  <tr><td>Stress</td><td>schody po 50 VU až na 400, kratší pauzy</td><td>bod zlomu</td><td class="v">21 min</td></tr>
  <tr><td>Spike</td><td>10 → za 10 s 300 VU na 1 min → zpět 10</td><td>výkyv a zotavení</td><td class="v">6,5 min</td></tr>
  <tr><td>Soak</td><td>30 VU konstantně</td><td>hromadící se problémy</td><td class="v">60 min</td></tr>
</table>
<p class="chip" style="left:128px;top:800px">75 % zákazníci · 18 % dodavatelé · 7 % admini · pauza 1–3 s · před každým scénářem čistá DB</p>`,
    notes: `Zátěž jsem generoval v k6 a ==všech pět scénářů má stejné chování uživatelů==: tři čtvrtiny zákazníci, kteří prohlížejí a objednávají, zbytek dodavatelé a admini, mezi kroky jedna až tři sekundy. Baseline pět uživatelů, load do padesáti, ==stress po schodech až na čtyři sta==, spike skok na tři sta a soak hodina s třiceti. ==Před každým scénářem čistá databáze==, aby šly výsledky porovnat.`,
  },

  {
    id: 'vysledky',
    cls: 'paper',
    section: '02 · Zátěž',
    tr: 'slide',
    sec: 35,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Výsledky · odezva u klienta (k6)</p>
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
    notes: `Čísla z k6, tak jak to vidí uživatel. ==Baseline i load bez chyby, medián v obou 4,6 milisekundy== – desetkrát víc uživatelů nic nezměnilo. Soak: hodina bez chyby a bez zpomalení. Timeouty přišly jen ve stressu a spiku. [KLIK] A hlavně: ==nikde ani jedna odpověď 5xx. Aplikace nespadla, požadavky se k ní jen nedostaly.==`,
  },

  {
    id: 'stopy',
    cls: 'paper',
    section: '02 · Zátěž',
    tr: 'slide',
    sec: 45,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Baseline a load · co ukázal monitoring</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Tři stopy ještě před stress testem</h2>
<div class="panel" style="left:128px;top:320px;width:530px;height:360px">
  <p class="n">01 · N+1</p>
  <p class="display" style="font-size:110px;line-height:1;margin-top:20px"><span data-count>18</span>–<span data-count>23</span></p>
  <p class="small" style="margin-top:18px">SQL dotazů na jeden výpis objednávek. Ostatní endpointy 3.</p>
</div>
<div class="panel" style="left:695px;top:320px;width:530px;height:360px">
  <p class="n">02 · PŘIHLÁŠENÍ</p>
  <p class="display" style="font-size:110px;line-height:1;margin-top:20px"><span data-count>46</span> ms</p>
  <p class="small" style="margin-top:18px">bcrypt, dvacetkrát dražší než běžný požadavek.</p>
</div>
<div class="panel" style="left:1262px;top:320px;width:530px;height:360px">
  <p class="n">03 · PROCESY APACHE</p>
  <p class="display plum" style="font-size:110px;line-height:1;margin-top:20px"><span data-count>53</span>/150</p>
  <p class="small" style="margin-top:18px">obsazených při 50 VU, přitom CPU webu jen 5–17 %.</p>
</div>
<p class="italic" data-step="1" style="left:128px;top:760px;width:1664px;font-size:56px;line-height:1.15;border-left:6px solid ${C.plum};padding-left:36px">Hypotéza: kolem 150 uživatelů dojdou procesy Apache dřív než procesor.</p>`,
    notes: `Už v load testu ukázal monitoring tři stopy. ==Výpis objednávek dělá osmnáct až třiadvacet SQL dotazů== – klasické N+1. ==Přihlášení trvá 46 milisekund==, protože bcrypt je schválně pomalý. A třetí mě překvapila: ==při padesáti uživatelích 53 obsazených procesů Apache, ale procesor jen na pět až sedmnáct procentech==. Každý uživatel drží keep-alive spojení a v režimu prefork drží spojení celý proces. Apache jich má sto padesát. [KLIK] Proto hypotéza: ==kolem sto padesáti uživatelů dojdou procesy dřív než procesor.==`,
  },

  {
    id: 'stress',
    cls: 'paper',
    section: '02 · Zátěž',
    tr: 'slide',
    sec: 90,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Stress test · 6. 12. 12:28–12:49</p>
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
  <text x="${sx(150) + 16}" y="70" fill="${C.plum}" font-size="22" font-weight="600" ${MONO}>150/150 PROCESŮ APACHE · CPU JEN 38 %</text>
</svg>
<p class="body" data-step="2" style="left:128px;top:860px;width:1664px"><span class="mark">Server: 0× 5xx, P95 11 ms.</span> Klient: <b class="plum">2 673 timeoutů</b>. Fronta před Apachem není v trasách vidět.</p>`,
    notes: `A přesně to se stalo. Propustnost roste do sto padesáti uživatelů – padesát osm, sto patnáct, sto šedesát šest požadavků za sekundu – a pak se ==zastaví kolem sto sedmdesáti pěti==, i když uživatelů přibývá až na čtyři sta třicet. [KLIK] V tu chvíli je ==obsazeno všech sto padesát procesů Apache==, ale procesor webu je na 38 procentech. ==Procesor to není.== [UKÁZKA: záložka „Stress“ – „Požadavky za sekundu“ (rovná čára od 12:33), „Apache: obsazené workery“ (150), „CPU kontejnerů“, „Chyby serveru (5xx)“ prázdný.] [KLIK] A tohle je pro mě nejdůležitější zjištění: ==graf chyb serveru je prázdný, ale k6 zaznamenal 2 673 timeoutů.== Požadavek, který čeká ve frontě Apache, se do PHP vůbec nedostane, takže pro něj nevznikne span. ==Přetížení ukázala až metrika procesů a měření u klienta.==`,
  },

  {
    id: 'spike',
    cls: 'dark',
    section: '02 · Zátěž',
    tr: 'zoom',
    sec: 40,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Spike test · 10 → 300 → 10 uživatelů</p>
<h2 class="title" style="left:128px;top:196px;width:1664px;color:${C.onDark}">Náraz zvládnutý, přihlášení ne</h2>
<svg aria-label="P95 na serveru po 30 s: před nárazem 5 ms, při nárazu 491 ms, pak 46, 16 a znovu 5 ms" style="left:128px;top:330px" width="900" height="400" viewBox="0 0 900 400">
  <line x1="20" y1="330" x2="880" y2="330" stroke="${C.onDarkMuted}" stroke-opacity=".6" stroke-width="2"/>
  ${spikeBars}
  <text x="20" y="380" fill="${C.onDarkMuted}" font-size="19" ${MONO}>P95 NA SERVERU [MS] · OKNA PO 30 S</text>
</svg>
<div style="left:1100px;top:330px;width:692px;display:flex;flex-direction:column;gap:36px">
  <div><p class="display amber" style="font-size:96px;line-height:1"><span data-count>711</span> ms</p><p class="small muted" style="margin-top:6px">P95 přihlášení při nárazu (v klidu 50 ms)</p></div>
  <div data-step="1"><p class="display" style="font-size:96px;line-height:1;color:${C.plumLight}"><span data-count>27</span> %</p><p class="small muted" style="margin-top:6px">přihlášení skončilo timeoutem, CPU webu 163 %</p></div>
  <div data-step="2"><p class="display" style="font-size:96px;line-height:1;color:${C.onDark}">&lt; <span data-count>60</span> s</p><p class="small muted" style="margin-top:6px">zotavení na úroveň baseline</p></div>
</div>`,
    notes: `[UKÁZKA volitelně: záložka „Spike“.] Ve spiku skočí uživatelé za deset sekund z deseti na tři sta. ==P95 na serveru vyskočí z pěti milisekund na 491==, protože skoro tři sta lidí se naráz přihlašuje a ==přihlášení trvá místo padesáti milisekund sedm set==. [KLIK] Procesor vyskočil na 163 procent a ==27 procent přihlášení skončilo timeoutem==. [KLIK] Zotavení je ale rychlé – ==do minuty je odezva zpátky na baseline==.`,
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
    section: '03 · Fuzzing',
    tr: 'slide',
    sec: 40,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">RESTler 9.3 · konfigurace</p>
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
    notes: `Fuzzing jsem dělal ==RESTlerem od Microsoftu==: z popisu API si vygeneruje gramatiku a skládá posloupnosti požadavků s nesmyslnými daty. ==První test pokryl jen 9 z 21 operací== – a chyba nebyla v API, ale v tom, jak jsem ho RESTleru popsal. Nepoznal třeba, že product_id patří do parametru productId, sám se odhlásil a pak dostával samá 401. ==Po úpravách konfigurace 19 z 21==, zbylé dvě jsem vyřadil záměrně.`,
  },

  {
    id: 'fuzzing',
    cls: 'paper',
    section: '03 · Fuzzing',
    tr: 'slide',
    sec: 40,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Průběh fuzzingu · 7. 12., 30 minut</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">10 140 požadavků, žádná 5xx</h2>
<svg aria-label="Odpovědi API během fuzzingu: 400 šest tisíc stokrát, 200, 201, 422, 404, 403, 401, 414, 204 a chyba serveru 5xx nula" style="left:128px;top:320px" width="900" height="450" viewBox="0 0 900 450">${codeBars}</svg>
<div class="panel" style="left:1100px;top:320px;width:692px;height:200px">
  <p class="n">4XX = ODMÍTNUTÍ NESMYSLU</p>
  <p class="small" style="margin-top:14px">Rozbitá data, neexistující produkt, cizí objednávka. Očekávané odpovědi.</p>
</div>
<div class="panel" data-step="1" style="left:1100px;top:550px;width:692px;height:220px">
  <p class="n">4 NÁLEZY RESTLERU</p>
  <p class="small" style="margin-top:14px">…/products/1<b>?injected_query_string=123</b> vrací 200. API ignoruje neznámé parametry: návrhové rozhodnutí, ne chyba.</p>
</div>`,
    notes: `[UKÁZKA volitelně: záložka „Fuzzing“.] ==Třicet minut, přes deset tisíc požadavků, ani jedna odpověď 5xx.== Nejvíc 400, protože RESTler data rozbíjí, a 422, když objednával produkt, který sám smazal. ==4xx je očekávané odmítnutí nesmyslu, 5xx by byla chyba implementace== – na dashboardu jsou ve dvou grafech. [KLIK] RESTler nahlásil čtyři nálezy, všechny stejné: ==neznámý parametr za ID API ignoruje== a vrátí 200. To je návrhové rozhodnutí, ne chyba.`,
  },

  {
    id: 'chyby',
    cls: 'paper',
    section: '03 · Fuzzing',
    tr: 'slide',
    sec: 100,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Nalezené chyby a reprodukce</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Dvě chyby, o kterých jsem nevěděl</h2>
<div class="panel" style="left:128px;top:320px;width:808px;height:470px">
  <p class="n plum">FAIL · FUZZING + KONTROLA DAT</p>
  <p class="title" style="font-size:44px;margin-top:14px">Smazání produktu vymaže položky starých objednávek</p>
  <p class="small" style="margin-top:20px">Cizí klíč <b>ON DELETE CASCADE</b>. Přerušený fuzzing: 10 objednávek bez položek. Plný běh: 0, protože úklid RESTleru je smazal.</p>
  <p class="chip" style="margin-top:22px">produkt → objednávka → DELETE 204 → 150 Kč, items: []</p>
</div>
<div class="panel" data-step="1" style="left:984px;top:320px;width:808px;height:470px">
  <p class="n plum">FAIL · ČTENÍ KÓDU</p>
  <p class="title" style="font-size:44px;margin-top:14px">catch (PDOException) v modelu Order nic nechytí</p>
  <p class="small" style="margin-top:20px">Soubor je v namespace a chybí <b>use PDOException</b>. Při chybě DB se neprovede rollback, klient dostane 500.</p>
</div>
<p class="body" data-step="2" style="left:128px;top:850px;width:1664px">K tomu výkon: <b>strop 150 uživatelů</b> · <b>hromadné přihlášení</b> · <b>N+1</b> u výpisu objednávek.</p>`,
    notes: `Teď co testy opravdu našly. ==Fuzzing jsem poprvé ukončil po dvaceti minutách a kontrola pak ukázala deset objednávek bez jediné položky.== Po plném běhu nula – protože ==RESTler na konci po sobě uklidí a chybu tím zakryl==. Příčina: položky mají na produkt kaskádové mazání. Ukážu to. [UKÁZKA ve Swaggeru a terminálu: 1) dodavatel@test.cz → POST /products {"name":"Demo pizza","price":150}; 2) zakaznik@test.cz → POST /orders s tímto produktem; 3) Get-Content tools\\consistency.sql | docker compose exec -T db mariadb -uroot -proot foodapp → 0; 4) dodavatel → DELETE /products/{id}; 5) znovu consistency.sql → 1.] Produkt, objednávka, kontrola nula. Smažu produkt – ==API vrátí 204, jako by bylo vše v pořádku== – a kontrola říká jedna: ==objednávka za sto padesát korun bez položek==. [KLIK] Druhou chybu jsem našel čtením kódu: ==catch na PDOException v modelu objednávky nic nechytí==, protože chybí import. Při chybě DB se neprovede rollback a uživatel dostane 500. [KLIK] K tomu výkonové problémy, o kterých už padla řeč.`,
  },

  {
    id: 'monitoring-pomohl',
    cls: 'dark',
    section: 'Závěr',
    tr: 'slide',
    sec: 40,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Jak monitoring pomohl</p>
<h2 class="title" style="left:128px;top:196px;width:1664px;color:${C.onDark}">Bez monitoringu bych viděl jen „je to pomalé“</h2>
<div class="panel" style="left:128px;top:330px;width:808px;height:230px"><p class="n">SPANY SQL → N+1</p><p class="small" style="margin-top:12px">18–23 dotazů na výpis objednávek už při 5 uživatelích, dřív než se to projevilo na odezvě.</p></div>
<div class="panel" style="left:984px;top:330px;width:808px;height:230px"><p class="n">PROCESY VS. CPU → PŘÍČINA</p><p class="small" style="margin-top:12px">150/150 procesů při 38 % CPU: přidávat výkon by nepomohlo.</p></div>
<div class="panel" style="left:128px;top:590px;width:808px;height:230px"><p class="n">TRACE_ID → KONKRÉTNÍ POŽADAVEK</p><p class="small" style="margin-top:12px">Chyba z k6 nebo z API se dohledá v Discover i s jejími SQL dotazy a logem.</p></div>
<div class="panel" data-step="1" style="left:984px;top:590px;width:808px;height:230px"><p class="n" style="color:${C.plumLight}">SLEPÉ MÍSTO: FRONTA</p><p class="small" style="margin-top:12px">Timeouty ve frontě Apache server nevidí. Měřit se musí aplikace, webový server i klient.</p></div>`,
    notes: `==Monitoring mi neřekl jen že, ale proč.== Spany SQL ukázaly N+1 dřív, než se projevil na odezvě. Procesy Apache proti procesoru ukázaly, že ==přidávat výkon by nepomohlo==. A trace_id vedlo od chyby v k6 až ke konkrétnímu požadavku. [KLIK] Ale ==frontu před aplikací monitoring neviděl==. Proto se musí ==měřit aplikace, webový server i klient==.`,
  },

  {
    id: 'limity',
    cls: 'paper',
    section: 'Závěr',
    tr: 'slide',
    sec: 40,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Limity testování a návrhy na zlepšení</p>
<h2 class="title" style="left:128px;top:196px;width:1664px">Čemu z čísel věřit a co opravit</h2>
<div class="panel" style="left:128px;top:320px;width:700px;height:520px">
  <p class="n">LIMITY</p>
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
    notes: `Limity: ==všechno běželo na jednom notebooku==, takže absolutní čísla nejsou produkční, ale ==poměry a bod zlomu ano==. Strop sto padesáti je vlastnost výchozího Apache a třicet minut fuzzingu nepokryje všechno. [KLIK] Opravil bych ==nejdřív obě chyby v kódu==: místo kaskády omezení nebo soft delete a doplnit import. Pak ==Apache v režimu event s PHP-FPM== a položky objednávek jedním dotazem.`,
  },

  {
    id: 'zaver',
    cls: 'dark',
    head: false,
    tr: 'zoom',
    sec: 25,
    html: `
<p class="kicker" style="left:128px;top:150px;width:900px">Závěr</p>
<h1 class="display" data-split style="left:124px;top:220px;width:1664px;font-size:110px;line-height:1.05">Aplikace drží. Server a&nbsp;data ne.</h1>
<div style="left:128px;top:560px;width:1664px;display:grid;grid-template-columns:repeat(4,1fr);gap:40px">
  <div><p class="display amber" style="font-size:80px;line-height:1"><span data-count>0</span>× 5xx</p><p class="small muted" style="margin-top:8px">ve všech testech</p></div>
  <div><p class="display amber" style="font-size:80px;line-height:1"><span data-count>150</span> VU</p><p class="small muted" style="margin-top:8px">bod zlomu: procesy Apache</p></div>
  <div><p class="display amber" style="font-size:80px;line-height:1"><span data-count>2</span> chyby</p><p class="small muted" style="margin-top:8px">v kódu a v datech</p></div>
  <div><p class="display amber" style="font-size:80px;line-height:1"><span data-count>3</span> strany</p><p class="small muted" style="margin-top:8px">měření: aplikace, server, klient</p></div>
</div>
<p class="italic" style="left:128px;top:880px;width:1664px;font-size:56px;color:${C.onDark}">Děkuji za pozornost. Otázky?</p>`,
    notes: `Shrnuto: ==aplikace ani jednou nespadla – nula odpovědí 5xx ve všech scénářích i ve fuzzingu==. Její limity jsou jinde: v konfiguraci serveru, který při sto padesáti uživatelích přestane přijímat další, a v integritě dat. A z monitoringu si odnáším hlavně to, že ==jedna strana nestačí==. Děkuju za pozornost, rád odpovím na otázky.`,
  },
];
