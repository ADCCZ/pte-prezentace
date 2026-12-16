# Délicious pod zátěží: text k přednesu

Tučně jsou klíčové věty. Verze k tisku: SCENAR.pdf.

2. samostatná práce KIV/PTE (Pokročilé testování), ZČU FAV, Oldřich Jan Švehla, prezentace 16. 12. 2026

Plánovaná délka **11:12** (759 vyslovených slov; čas počítá s klidným tempem 90 slov za minutu, 2 s na každý klik a s oběma živými ukázkami (Kibana 40 s, Swagger 45 s)).
`[KLIK]` znamená posun na další krok (šipka → nebo mezerník).
V prezentaci otevře klávesa **P** režim řečníka s tímto textem, časovačem a náhledem dalšího kroku.

## 01 Úvod

*0:00–0:35, cca 35 s*

[Předem: docker compose up -d, otevřená Kibana (Load) a Swagger, ve Swaggeru hotový produkt Demo pizza a objednávka, přihlášený admin, DELETE a GET předvyplněné. Viz Příprava na začátku.] Dobrý den, jmenuju se Oldřich Jan Švehla. Testoval jsem **svou semestrálku z KIV/WEB, rozvoz jídla Délicious**. Poslal jsem na ni **skoro tři sta tisíc požadavků** a půl hodiny ji rozbíjel fuzzer. Ukážu, kde se láme, co k tomu řekl monitoring, a **dvě chyby, o kterých jsem jako autor nevěděl**.

## 02 Výsledek v kostce

*0:35–0:59, cca 24 s*

Výsledek předem: **aplikace ani jednou nespadla**, nula odpovědí 5xx. Limity má jinde: **v konfiguraci webového serveru** kolem sto padesáti uživatelů a **v integritě dat**. `[KLIK]` Aplikace drží, nedrží server a data. [5xx = chyba serveru (např. 500 Internal Server Error), tedy skutečná chyba aplikace. 4xx = API odmítlo neplatný vstup, to je správné chování. Integrita dat = data v databázi si neodporují (objednávka má položky, součet sedí), podrobně slide 16.] [Kdyby se ptali na 5xx v dashboardu za celý den: tři odpovědi 503 na /api/v1/health kolem 12:00, 12:20 a 12:50. To je health check během restartu databáze mezi scénáři (run_all.ps1, Reset-Db), mimo samotné testy. /health při nedostupné DB schválně vrací 503.]

## 03 Předěl: Aplikace a monitoring

*0:59–1:04, cca 5 s*

Začnu aplikací a monitoringem.

## 04 Testovaná aplikace a REST API

*1:04–1:32, cca 28 s*

Délicious je PHP aplikace s MariaDB: zákazník objednává, dodavatel spravuje nabídku, admin schvaluje. **API původně neměla**, a protože RESTler bez popisu API nefunguje, **dopsal jsem jednadvacet operací** s OpenAPI a Swaggerem. Validace je striktní a **každá chyba vrací trace_id**. [21 operací = produkty 6 (výpis, detail, vytvoření, PUT, PATCH, smazání), objednávky 5, uživatelé 5, přihlášení 3 (registrace, login, logout), dodavatelé 1, health 1. trace_id = jedinečné ID trasy požadavku. Klient ho dostane v každé chybové odpovědi a podle něj se v Kibaně najde přesně ten požadavek i jeho SQL dotazy. Do původního kódu webu se sáhlo jen v 5 souborech kvůli napojení, web se chová stejně.]

## 05 Architektura

*1:32–2:12, cca 40 s*

Všechno běží v Dockeru, **web má dvě jádra a gigabajt paměti**. Zátěž posílá k6 z Windows, fuzzer RESTler z kontejneru. Aplikace posílá **trasy a logy přes OpenTelemetry**, Collector přidá metriky kontejnerů, **procesů Apache** a databáze a ukládá je do Elasticsearch. Místo Grafany ze zadání používám Kibanu z cvičení; **díky OpenTelemetry by šla Grafana připojit bez změny aplikace**. [Collector je prostředník: přijímá data z aplikace a k6, sám sbírá metriky Dockeru, Apache a MariaDB a všechno posílá do Elasticsearch. Limity 2 jádra a 1 GB: aby aplikace měla pevně dané prostředky jako na serveru a měření šla zopakovat. OTLP = protokol OpenTelemetry pro přenos dat.]

## 06 Monitoring a dashboard (ukázka v Kibaně)

*2:12–3:26, cca 74 s*

Měřím trasy, logy a metriky. Každý požadavek je span a **pod ním span každého SQL dotazu**. `[KLIK]` [Ukázka asi 40 s: Alt+Tab do Kibany (Load) → graf provozu nahoře → dolů k tabulce Endpointy, sloupec SQL/req → Alt+Tab zpět.] Tohle je dashboard z load testu. Nejzajímavější je poslední sloupec: **u většiny endpointů tři SQL dotazy, u výpisu objednávek devatenáct**. Chyby serveru a odmítnutí 4xx mají **každé svůj graf**. [Span = jeden úsek práce s časem začátku a délkou. HTTP požadavek je kořenový span, pod ním jsou spany SQL dotazů. SQL/req = průměrný počet dotazů do databáze na jeden požadavek. Výpis objednávek dělá 1 dotaz na seznam a pak zvlášť dotaz na položky každé objednávky, to je N+1 (slide 10).]

## 07 Předěl: Zátěž

*3:26–3:31, cca 5 s*

Teď zátěžové testy.

## 08 Zátěžové scénáře

*3:31–3:58, cca 27 s*

Všech pět scénářů v k6 má **stejné chování uživatelů**: hlavně zákazníci, kteří prohlížejí a objednávají, mezi kroky pauza. Liší se jen počtem uživatelů, **od pěti v baseline po čtyři sta ve stressu**. **Před každým scénářem čistá databáze.** [VU = virtuální uživatel, jeden simulovaný člověk, který opakovaně prochází scénář. Pauza 1–3 s mezi kroky napodobuje čtení stránky, bez ní by jeden VU posílal požadavky nepřetržitě. Poměr rolí odpovídá realitě: většina lidí nakupuje. Čistá DB = před každým scénářem stejná výchozí data, aby šly scénáře porovnat. Baseline 5 VU je klidový stav pro srovnání, load 50 VU očekávaný provoz, stress do 400 VU je přes dvojnásobek limitu 150 procesů Apache.]

## 09 Přehled výsledků

*3:58–4:27, cca 29 s*

Z pohledu uživatele: **baseline i load mají medián 4,6 milisekundy**, desetkrát víc lidí nic nezměnilo, a hodina soaku proběhla bez zpomalení. Timeouty jen ve stressu a spiku. `[KLIK]` A **nikde ani jedna 5xx: požadavky se k aplikaci jen nedostaly.** [P50 = medián, polovina požadavků je rychlejší. P95 = 95 % požadavků je rychlejších, zbylých 5 % je pomalý ocas. Čísla v tabulce jsou z k6, tedy jak to viděl uživatel včetně čekání ve frontě. Proto má spike P95 4,7 s, i když na serveru byla P95 jen 46 ms. Timeout = k6 čekal 30 s a požadavek vzdal.]

## 10 Baseline a load: tři stopy

*4:27–5:06, cca 39 s*

Monitoring ukázal už v load testu tři stopy. **N+1 u výpisu objednávek**, **přihlášení za 46 milisekund** kvůli bcryptu, a hlavně **53 obsazených procesů Apache při padesáti uživatelích, ale procesor do sedmnácti procent**. Keep-alive spojení drží celý proces a Apache jich má sto padesát. `[KLIK]` Hypotéza: **u sto padesáti uživatelů dojdou procesy dřív než procesor**. [N+1 = jeden dotaz na seznam a pak jeden dotaz na každou položku zvlášť, místo jednoho dotazu na všechno. bcrypt = algoritmus pro ukládání hesel, záměrně pomalý, aby se hesla nedala rychle hádat. Keep-alive = spojení zůstane po odpovědi otevřené pro další požadavky. Apache v režimu prefork má na každé otevřené spojení jeden proces, i když uživatel zrovna nic nedělá. Limit je MaxRequestWorkers 150.]

## 11 Stress test: bod zlomu

*5:06–5:59, cca 53 s*

A to se potvrdilo. Propustnost roste a **u sto padesáti uživatelů se zastaví kolem sto sedmdesáti pěti požadavků za sekundu**, i když uživatelů přibývá. **Maximální udržitelná zátěž je tedy asi sto padesát souběžných uživatelů.** `[KLIK]` Všech **sto padesát procesů je obsazených, procesor na 38 procentech**. Výkon to není. `[KLIK]` A nejdůležitější: **server nezaznamenal žádnou chybu, k6 přitom 2 673 timeoutů**. Požadavek čekající ve frontě Apache se do PHP nedostane, takže **ho trasy nevidí**. [CPU 38 % je v měřítku Dockeru, kde 100 % = 1 jádro a web má 2 jádra (max 200 %). Využitá byla tedy zhruba pětina výkonu. Proč server timeouty nevidí: požadavek čeká ve frontě spojení Apache, a když se procesy neuvolní do 30 s, klient ho vzdá. Do PHP se vůbec nedostane, takže pro něj nevznikne span ani log. 2 673 timeoutů ze 187 092 požadavků = 1,4 %. Náprava: kratší KeepAliveTimeout, víc procesů (paměti je dost, 338 MB z 1 GB) nebo mpm_event s PHP-FPM.]

## 12 Spike test

*5:59–6:30, cca 31 s*

Ve spiku skočí uživatelé za deset sekund na tři sta a **všichni se naráz přihlašují**. `[KLIK]` Přihlášení trvá **místo padesáti milisekund sedm set**, procesor je na 163 procentech a **čtvrtina přihlášení skončí timeoutem**. `[KLIK]` Ale **do minuty je odezva zpátky**. [Graf: není to histogram. Každý sloupec je jedno 30sekundové okno (12:51 až 12:56:30), výška = P95 odezvy na serveru. Čtvrtý sloupec 491 ms je náraz ve 12:52:30, pak 46 ms, 16 ms a od 12:54 zase kolem 5 ms. CPU 163 % je ze 200 % (2 jádra), tedy skoro obě jádra: 290 přihlášení × 46 ms bcryptu ≈ 13 s práce procesoru během 10 s náběhu. Ve stressu tohle nenastalo, protože uživatelé přibývali postupně a každý se přihlásí jen jednou. Sonda /health zasažená nebyla, protože si od začátku drží vlastní spojení.]

## 13 Předěl: Fuzzing

*6:30–6:35, cca 5 s*

A třetí část, fuzzing.

## 14 RESTler: konfigurace a pokrytí

*6:35–7:15, cca 40 s*

RESTler od Microsoftu si z OpenAPI vygeneruje gramatiku a skládá posloupnosti požadavků s nesmyslnými daty. Nejdřív jsem pustil **základní fuzz-lean**, pak **půl hodiny hlubšího fuzzingu se závislostmi mezi operacemi**. **První test pokryl jen 9 z 21 operací**, chyba byla v mém popisu, ne v API. Po doplnění slovníku a závislostí **19 z 21**, dvě jsem vyřadil záměrně. [Kdyby se ptali proč: logout by zneplatnil token fuzzeru a všechno další by skončilo na 401. Smazání uživatele by odstranilo testovací účet dřív, než se na něm otestuje čtení a úprava (při úklidu na konci se stejně zavolá, 31× bez 5xx). Obě operace pokrývá tools/api_e2e.py, 94 kontrol všech operací.] [Pojmy: gramatika = RESTlerem vygenerovaný popis, jak sestavit každý požadavek a odkud vzít hodnoty. Slovník = platné hodnoty pro parametry (e-mail, telefon, limit=10), jinak by skoro vše skončilo na validaci. Anotace = ruční doplnění závislostí, které RESTler nepoznal sám (product_id z odpovědi patří do {productId} v cestě). fuzz-lean = každá operace jednou se všemi checkery, fuzz = dlouhý běh s posloupnostmi operací.]

## 15 Průběh fuzzingu

*7:15–7:57, cca 42 s*

**Třicet minut, deset tisíc požadavků, ani jedna 5xx**, a **odezva ani prostředky se nezměnily**: P95 na serveru 6,5 milisekundy, procesor webu v průměru dvě procenta. Většina odpovědí jsou 400, protože RESTler data rozbíjí, a **to je správné odmítnutí, ne chyba**. `[KLIK]` Jeho čtyři nálezy jsou stejné: **API ignoruje neznámý parametr v URL**. To je návrhové rozhodnutí, ne chyba. [422 = objednávka neexistujícího produktu (RESTler produkt nejdřív smazal a pak ho zkusil objednat). 414 = příliš dlouhá URL, odmítne ji už Apache. Nález InvalidDynamicObject: API ignoruje neznámé parametry v URL a vrátí 200. To dělá většina REST API, proto to beru jako návrhové rozhodnutí. Šlo by to změnit na 400 u neznámých parametrů. CPU webu během fuzzingu průměr 2 %, max 39 %, RAM 40–44 MB.]

## 16 Nalezené chyby a reprodukce (živá ukázka)

*7:57–9:54, cca 117 s*

Skutečnou chybu našla až **kontrola dat: po přerušeném fuzzingu deset objednávek bez položek**. Po plném běhu nula, protože **RESTler po sobě uklidil**. Příčina je kaskádové mazání, ukážu to. [Ukázka asi 60 s, produkt a objednávka připravené předem, Swagger přihlášený jako admin. PowerShell: šipka nahoru, Enter → 0. Swagger: Execute u DELETE /products/{productId} → 204. Swagger: Execute u GET /orders/{orderId} → total_price 150, items prázdné. PowerShell: znovu → 1.] Kontrola nula. Smažu produkt, **API vrátí 204**. A teď ta objednávka: **cena pořád sto padesát korun, ale položky prázdné**. Kontrola teď hlásí jedna. `[KLIK]` Druhou chybu jsem našel v kódu: **catch na PDOException nic nechytí**, chybí import, takže se neprovede rollback. `[KLIK]` K tomu tři výkonové problémy z předchozí části. [ON DELETE CASCADE = při smazání produktu databáze sama smaže i řádky, které na něj odkazují (položky objednávek). Úklid (GC) RESTleru na konci smaže objekty, které vytvořil, včetně objednávek, proto po plném běhu chyba zmizela. Druhá chyba: soubor je v namespace App\Models, takže PDOException bez use se hledá jako App\Models\PDOException, která neexistuje, a catch nic nezachytí. Oprava: ON DELETE RESTRICT nebo soft delete produktu a 409 v API; u výjimky doplnit use PDOException.]

## 17 Jak monitoring pomohl

*9:54–10:23, cca 29 s*

**Monitoring neřekl jen že, ale proč**: spany SQL ukázaly N+1, procesy proti procesoru ukázaly, že **víc výkonu by nepomohlo**, a trace_id vedlo ke konkrétnímu požadavku. `[KLIK]` **Frontu před aplikací ale neviděl**, proto se musí měřit **server i klient**. [Slepé místo = fronta spojení před Apachem. Požadavek, který v ní čeká, ještě není v aplikaci, takže ho trasy nezaznamenají. Odhalí ho jen metrika obsazených procesů Apache (150/150) a měření na straně klienta (k6).]

## 18 Limity testování a návrhy na zlepšení

*10:23–10:50, cca 27 s*

Limity: **vše běželo na jednom notebooku**, takže platí poměry a bod zlomu, ne absolutní čísla. `[KLIK]` Opravil bych **nejdřív obě chyby v kódu**, pak **Apache v režimu event s PHP-FPM** a položky objednávek jedním dotazem. [Jeden notebook = k6, aplikace i monitoring si berou stejný procesor, takže absolutní čísla (175 req/s) platí jen tady. Platí ale poměry a příčina stropu. mpm_event = režim Apache, kde nečinné spojení nedrží proces. PHP-FPM = PHP běží ve vlastní skupině procesů, ne uvnitř Apache.]

## 19 Závěr

*10:50–11:12, cca 22 s*

Shrnuto: **nula odpovědí 5xx ve všech testech**, limity jsou v konfiguraci serveru a v integritě dat. A z monitoringu si odnáším, že **jedna strana nestačí**. Děkuju, rád odpovím na otázky.

---

Tento soubor se generuje ze `src/slides.js` příkazem `npm run scenar`. Text upravuj tam.
