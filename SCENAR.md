# Délicious pod zátěží: text k přednesu

Tučně jsou klíčové věty. Verze k tisku: SCENAR.pdf.

2. samostatná práce KIV/PTE (Pokročilé testování), ZČU FAV · Oldřich Jan Švehla · prezentace 16. 12. 2026

Plánovaná délka **12:40** (1250 slov; čas je odhadnutý podle zkoušky nanečisto, asi 80 slov za minutu včetně pauz a kliků).
`[KLIK]` znamená posun na další krok (šipka → nebo mezerník).
V prezentaci otevře klávesa **P** režim řečníka s tímto textem, časovačem a náhledem dalšího kroku.

## 01 · Úvod

*0:00–0:30 · cca 30 s*

[UKÁZKA: před začátkem běží docker compose up -d a v prohlížeči jsou otevřené záložky Load, Stress, Spike, Fuzzing a Swagger.] Dobrý den, jmenuju se Oldřich Jan Švehla. Ve druhé samostatné práci jsem testoval aplikaci, kterou znám zevnitř – **svou semestrálku z KIV/WEB, rozvoz jídla Délicious**. Poslal jsem na ni **skoro tři sta tisíc požadavků**, z toho přes deset tisíc z fuzzeru, který data schválně rozbíjí. Ukážu, kde se aplikace láme, co mi o tom řekl monitoring, a **dvě chyby, o kterých jsem jako autor neměl tušení**.

## 02 · Výsledek v kostce

*0:30–0:55 · cca 25 s*

Nejdřív, kam mířím. **Aplikace během všech testů ani jednou nespadla** – nula odpovědí 5xx. Její limity jsou jinde: v **konfiguraci webového serveru**, který při zhruba sto padesáti uživatelích přestane přijímat další, a v **integritě dat**. `[KLIK]` Zkrátka: aplikace drží, nedrží server a data. Teď postupně, jak jsem na to přišel.

## 03 · Předěl: Aplikace a monitoring

*0:55–1:00 · cca 5 s*

Začnu aplikací a monitoringem.

## 04 · Testovaná aplikace a REST API

*1:00–1:40 · cca 40 s*

Délicious je PHP aplikace – vlastní MVC, šablony Twig a MariaDB. Zákazník objedná jídlo, dodavatel spravuje nabídku a admin schvaluje dodavatele. **Žádné API původně neměla**, a protože RESTler bez popisu API nejde použít, dopsal jsem **API s jednadvaceti operacemi**. Validace je striktní: text místo ceny dostane 400, návrat dokončené objednávky do stavu pending 409. A **každá chyba vrací trace_id** – k tomu se ještě vrátím.

## 05 · Architektura

*1:40–2:25 · cca 45 s*

Aplikace běží v Dockeru v Apachi s PHP, **dvě jádra a gigabajt paměti**, vedle ní MariaDB. Zátěž posílá k6 z mého Windows a RESTler z kontejneru. Zelená část je monitoring: aplikace posílá **trasy a logy přes OpenTelemetry do Collectoru**, ten k tomu sbírá metriky – procesor a paměť kontejnerů, **obsazené procesy Apache** a spojení databáze – a všechno ukládá do Elasticsearch. Dívám se na to v Kibaně. Zadání zmiňuje Grafanu; zvolil jsem Kibanu z cvičení, ale **data jdou přes OpenTelemetry**, takže Grafana by šla napojit bez změny aplikace.

## 06 · Monitoring a dashboard (ukázka v Kibaně)

*2:25–3:40 · cca 75 s*

Měřím tři věci. **Trasy** – každý požadavek je span s cestou, kódem a dobou, a **pod ním span každého SQL dotazu**. **Logy** propojené s trasou přes trace_id. A **metriky infrastruktury**. Instrumentaci jsem napsal jako malou knihovnu bez závislostí a formát ověřil proti schématu OpenTelemetry. `[KLIK]` Ukážu dashboard. [UKÁZKA: záložka „Load“, sjíždět dolů.] Nahoře provoz – load test nabíhá na dvacet a pak na padesát uživatelů. [UKÁZKA: tabulka „Endpointy“, sloupec SQL/req.] Tady mě nejvíc zaujal poslední sloupec: **u většiny endpointů tři SQL dotazy na požadavek, u výpisu objednávek skoro devatenáct.** Dál jsou prostředky a chybovost, kde jsou **zvlášť chyby serveru 5xx a zvlášť odmítnutí 4xx**. [UKÁZKA: zpět do prezentace.]

## 07 · Předěl: Zátěž

*3:40–3:45 · cca 5 s*

Teď zátěžové testy.

## 08 · Zátěžové scénáře

*3:45–4:20 · cca 35 s*

Zátěž jsem generoval v k6 a **všech pět scénářů má stejné chování uživatelů**: tři čtvrtiny zákazníci, kteří prohlížejí a objednávají, zbytek dodavatelé a admini, mezi kroky jedna až tři sekundy. Baseline pět uživatelů, load do padesáti, **stress po schodech až na čtyři sta**, spike skok na tři sta a soak hodina s třiceti. **Před každým scénářem čistá databáze**, aby šly výsledky porovnat.

## 09 · Přehled výsledků

*4:20–4:55 · cca 35 s*

Čísla z k6, tak jak to vidí uživatel. **Baseline i load bez chyby, medián v obou 4,6 milisekundy** – desetkrát víc uživatelů nic nezměnilo. Soak: hodina bez chyby a bez zpomalení. Timeouty přišly jen ve stressu a spiku. `[KLIK]` A hlavně: **nikde ani jedna odpověď 5xx. Aplikace nespadla, požadavky se k ní jen nedostaly.**

## 10 · Baseline a load: tři stopy

*4:55–5:40 · cca 45 s*

Už v load testu ukázal monitoring tři stopy. **Výpis objednávek dělá osmnáct až třiadvacet SQL dotazů** – klasické N+1. **Přihlášení trvá 46 milisekund**, protože bcrypt je schválně pomalý. A třetí mě překvapila: **při padesáti uživatelích 53 obsazených procesů Apache, ale procesor jen na pět až sedmnáct procentech**. Každý uživatel drží keep-alive spojení a v režimu prefork drží spojení celý proces. Apache jich má sto padesát. `[KLIK]` Proto hypotéza: **kolem sto padesáti uživatelů dojdou procesy dřív než procesor.**

## 11 · Stress test: bod zlomu (ukázka v Kibaně)

*5:40–7:10 · cca 90 s*

A přesně to se stalo. Propustnost roste do sto padesáti uživatelů – padesát osm, sto patnáct, sto šedesát šest požadavků za sekundu – a pak se **zastaví kolem sto sedmdesáti pěti**, i když uživatelů přibývá až na čtyři sta třicet. `[KLIK]` V tu chvíli je **obsazeno všech sto padesát procesů Apache**, ale procesor webu je na 38 procentech. **Procesor to není.** [UKÁZKA: záložka „Stress“ – „Požadavky za sekundu“ (rovná čára od 12:33), „Apache: obsazené workery“ (150), „CPU kontejnerů“, „Chyby serveru (5xx)“ prázdný.] `[KLIK]` A tohle je pro mě nejdůležitější zjištění: **graf chyb serveru je prázdný, ale k6 zaznamenal 2 673 timeoutů.** Požadavek, který čeká ve frontě Apache, se do PHP vůbec nedostane, takže pro něj nevznikne span. **Přetížení ukázala až metrika procesů a měření u klienta.**

## 12 · Spike test

*7:10–7:50 · cca 40 s*

[UKÁZKA volitelně: záložka „Spike“.] Ve spiku skočí uživatelé za deset sekund z deseti na tři sta. **P95 na serveru vyskočí z pěti milisekund na 491**, protože skoro tři sta lidí se naráz přihlašuje a **přihlášení trvá místo padesáti milisekund sedm set**. `[KLIK]` Procesor vyskočil na 163 procent a **27 procent přihlášení skončilo timeoutem**. `[KLIK]` Zotavení je ale rychlé – **do minuty je odezva zpátky na baseline**.

## 13 · Předěl: Fuzzing

*7:50–7:55 · cca 5 s*

A třetí část, fuzzing.

## 14 · RESTler: konfigurace a pokrytí

*7:55–8:35 · cca 40 s*

Fuzzing jsem dělal **RESTlerem od Microsoftu**: z popisu API si vygeneruje gramatiku a skládá posloupnosti požadavků s nesmyslnými daty. **První test pokryl jen 9 z 21 operací** – a chyba nebyla v API, ale v tom, jak jsem ho RESTleru popsal. Nepoznal třeba, že product_id patří do parametru productId, sám se odhlásil a pak dostával samá 401. **Po úpravách konfigurace 19 z 21**, zbylé dvě jsem vyřadil záměrně.

## 15 · Průběh fuzzingu

*8:35–9:15 · cca 40 s*

[UKÁZKA volitelně: záložka „Fuzzing“.] **Třicet minut, přes deset tisíc požadavků, ani jedna odpověď 5xx.** Nejvíc 400, protože RESTler data rozbíjí, a 422, když objednával produkt, který sám smazal. **4xx je očekávané odmítnutí nesmyslu, 5xx by byla chyba implementace** – na dashboardu jsou ve dvou grafech. `[KLIK]` RESTler nahlásil čtyři nálezy, všechny stejné: **neznámý parametr za ID API ignoruje** a vrátí 200. To je návrhové rozhodnutí, ne chyba.

## 16 · Nalezené chyby a reprodukce (živá ukázka)

*9:15–10:55 · cca 100 s*

Teď co testy opravdu našly. **Fuzzing jsem poprvé ukončil po dvaceti minutách a kontrola pak ukázala deset objednávek bez jediné položky.** Po plném běhu nula – protože **RESTler na konci po sobě uklidí a chybu tím zakryl**. Příčina: položky mají na produkt kaskádové mazání. Ukážu to. [UKÁZKA ve Swaggeru a terminálu: 1) dodavatel@test.cz → POST /products {"name":"Demo pizza","price":150}; 2) zakaznik@test.cz → POST /orders s tímto produktem; 3) Get-Content tools\consistency.sql | docker compose exec -T db mariadb -uroot -proot foodapp → 0; 4) dodavatel → DELETE /products/{id}; 5) znovu consistency.sql → 1.] Produkt, objednávka, kontrola nula. Smažu produkt – **API vrátí 204, jako by bylo vše v pořádku** – a kontrola říká jedna: **objednávka za sto padesát korun bez položek**. `[KLIK]` Druhou chybu jsem našel čtením kódu: **catch na PDOException v modelu objednávky nic nechytí**, protože chybí import. Při chybě DB se neprovede rollback a uživatel dostane 500. `[KLIK]` K tomu výkonové problémy, o kterých už padla řeč.

## 17 · Jak monitoring pomohl

*10:55–11:35 · cca 40 s*

**Monitoring mi neřekl jen že, ale proč.** Spany SQL ukázaly N+1 dřív, než se projevil na odezvě. Procesy Apache proti procesoru ukázaly, že **přidávat výkon by nepomohlo**. A trace_id vedlo od chyby v k6 až ke konkrétnímu požadavku. `[KLIK]` Ale **frontu před aplikací monitoring neviděl**. Proto se musí **měřit aplikace, webový server i klient**.

## 18 · Limity testování a návrhy na zlepšení

*11:35–12:15 · cca 40 s*

Limity: **všechno běželo na jednom notebooku**, takže absolutní čísla nejsou produkční, ale **poměry a bod zlomu ano**. Strop sto padesáti je vlastnost výchozího Apache a třicet minut fuzzingu nepokryje všechno. `[KLIK]` Opravil bych **nejdřív obě chyby v kódu**: místo kaskády omezení nebo soft delete a doplnit import. Pak **Apache v režimu event s PHP-FPM** a položky objednávek jedním dotazem.

## 19 · Závěr

*12:15–12:40 · cca 25 s*

Shrnuto: **aplikace ani jednou nespadla – nula odpovědí 5xx ve všech scénářích i ve fuzzingu**. Její limity jsou jinde: v konfiguraci serveru, který při sto padesáti uživatelích přestane přijímat další, a v integritě dat. A z monitoringu si odnáším hlavně to, že **jedna strana nestačí**. Děkuju za pozornost, rád odpovím na otázky.

---

Tento soubor se generuje ze `src/slides.js` příkazem `npm run scenar`. Text upravuj tam.
