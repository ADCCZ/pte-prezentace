# Délicious pod zátěží: text k přednesu

Tučně jsou klíčové věty. Verze k tisku: SCENAR.pdf.

2. samostatná práce KIV/PTE (Pokročilé testování), ZČU FAV · Oldřich Jan Švehla · prezentace 16. 12. 2026

Plánovaná délka **10:53** (753 vyslovených slov; čas počítá s klidným tempem 90 slov za minutu, 2 s na každý klik a s oběma živými ukázkami (Kibana 40 s, Swagger 45 s)).
`[KLIK]` znamená posun na další krok (šipka → nebo mezerník).
V prezentaci otevře klávesa **P** režim řečníka s tímto textem, časovačem a náhledem dalšího kroku.

## 01 · Úvod

*0:00–0:35 · cca 35 s*

[PŘÍPRAVA: běží docker compose up -d; v prohlížeči otevřené záložky Load a Swagger; ve Swaggeru už vytvořený produkt „Demo pizza“ (dodavatel) a objednávka s ním (zákazník), postup je ve scénáři hned na začátku, „Příprava krok za krokem“.] Dobrý den, jmenuju se Oldřich Jan Švehla. Testoval jsem **svou semestrálku z KIV/WEB, rozvoz jídla Délicious**. Poslal jsem na ni **skoro tři sta tisíc požadavků** a půl hodiny ji rozbíjel fuzzer. Ukážu, kde se láme, co k tomu řekl monitoring, a **dvě chyby, o kterých jsem jako autor nevěděl**.

## 02 · Výsledek v kostce

*0:35–0:59 · cca 24 s*

Výsledek předem: **aplikace ani jednou nespadla**, nula odpovědí 5xx. Limity má jinde: **v konfiguraci webového serveru** kolem sto padesáti uživatelů a **v integritě dat**. `[KLIK]` Aplikace drží, nedrží server a data.

## 03 · Předěl: Aplikace a monitoring

*0:59–1:04 · cca 5 s*

Začnu aplikací a monitoringem.

## 04 · Testovaná aplikace a REST API

*1:04–1:32 · cca 28 s*

Délicious je PHP aplikace s MariaDB: zákazník objednává, dodavatel spravuje nabídku, admin schvaluje. **API původně neměla**, a protože RESTler bez popisu API nefunguje, **dopsal jsem jednadvacet operací** s OpenAPI a Swaggerem. Validace je striktní a **každá chyba vrací trace_id**.

## 05 · Architektura

*1:32–2:12 · cca 40 s*

Všechno běží v Dockeru, **web má dvě jádra a gigabajt paměti**. Zátěž posílá k6 z Windows, fuzzer RESTler z kontejneru. Aplikace posílá **trasy a logy přes OpenTelemetry**, Collector přidá metriky kontejnerů, **procesů Apache** a databáze a ukládá je do Elasticsearch. Místo Grafany ze zadání používám Kibanu z cvičení; **díky OpenTelemetry by šla Grafana připojit bez změny aplikace**.

## 06 · Monitoring a dashboard (ukázka v Kibaně)

*2:12–3:26 · cca 74 s*

Měřím trasy, logy a metriky. Každý požadavek je span a **pod ním span každého SQL dotazu**. `[KLIK]` [UKÁZKA asi 40 s: záložka „Load“ – nahoře provoz, pak tabulka „Endpointy“, sloupec SQL/req. Pak zpět do prezentace.] Tohle je dashboard z load testu. Nejzajímavější je poslední sloupec: **u většiny endpointů tři SQL dotazy, u výpisu objednávek devatenáct**. Chyby serveru a odmítnutí 4xx mají **každé svůj graf**.

## 07 · Předěl: Zátěž

*3:26–3:31 · cca 5 s*

Teď zátěžové testy.

## 08 · Zátěžové scénáře

*3:31–3:58 · cca 27 s*

Všech pět scénářů v k6 má **stejné chování uživatelů**: hlavně zákazníci, kteří prohlížejí a objednávají, mezi kroky pauza. Liší se jen počtem uživatelů, **od pěti v baseline po čtyři sta ve stressu**. **Před každým scénářem čistá databáze.**

## 09 · Přehled výsledků

*3:58–4:27 · cca 29 s*

Z pohledu uživatele: **baseline i load mají medián 4,6 milisekundy**, desetkrát víc lidí nic nezměnilo, a hodina soaku proběhla bez zpomalení. Timeouty jen ve stressu a spiku. `[KLIK]` A **nikde ani jedna 5xx: požadavky se k aplikaci jen nedostaly.**

## 10 · Baseline a load: tři stopy

*4:27–5:06 · cca 39 s*

Monitoring ukázal už v load testu tři stopy. **N+1 u výpisu objednávek**, **přihlášení za 46 milisekund** kvůli bcryptu, a hlavně **53 obsazených procesů Apache při padesáti uživatelích, ale procesor do sedmnácti procent**. Keep-alive spojení drží celý proces a Apache jich má sto padesát. `[KLIK]` Hypotéza: **u sto padesáti uživatelů dojdou procesy dřív než procesor**.

## 11 · Stress test: bod zlomu

*5:06–5:59 · cca 53 s*

A to se potvrdilo. Propustnost roste a **u sto padesáti uživatelů se zastaví kolem sto sedmdesáti pěti požadavků za sekundu**, i když uživatelů přibývá. **Maximální udržitelná zátěž je tedy asi sto padesát souběžných uživatelů.** `[KLIK]` Všech **sto padesát procesů je obsazených, procesor na 38 procentech**. Výkon to není. `[KLIK]` A nejdůležitější: **server nezaznamenal žádnou chybu, k6 přitom 2 673 timeoutů**. Požadavek čekající ve frontě Apache se do PHP nedostane, takže **ho trasy nevidí**.

## 12 · Spike test

*5:59–6:30 · cca 31 s*

Ve spiku skočí uživatelé za deset sekund na tři sta a **všichni se naráz přihlašují**. `[KLIK]` Přihlášení trvá **místo padesáti milisekund sedm set**, procesor je na 163 procentech a **čtvrtina přihlášení skončí timeoutem**. `[KLIK]` Ale **do minuty je odezva zpátky**.

## 13 · Předěl: Fuzzing

*6:30–6:35 · cca 5 s*

A třetí část, fuzzing.

## 14 · RESTler: konfigurace a pokrytí

*6:35–7:15 · cca 40 s*

RESTler od Microsoftu si z OpenAPI vygeneruje gramatiku a skládá posloupnosti požadavků s nesmyslnými daty. Nejdřív jsem pustil **základní fuzz-lean**, pak **půl hodiny hlubšího fuzzingu se závislostmi mezi operacemi**. **První test pokryl jen 9 z 21 operací**, chyba byla v mém popisu, ne v API. Po doplnění slovníku a závislostí **19 z 21**, dvě jsem vyřadil záměrně. [POZNÁMKA, jen pokud se zeptají proč: logout by zneplatnil token fuzzeru a všechno další by skončilo na 401. Smazání uživatele by odstranilo testovací účet dřív, než se na něm otestuje čtení a úprava (při úklidu na konci se stejně zavolá, 31× bez 5xx). Obě operace pokrývá tools/api_e2e.py, 94 kontrol všech operací.]

## 15 · Průběh fuzzingu

*7:15–7:57 · cca 42 s*

**Třicet minut, deset tisíc požadavků, ani jedna 5xx**, a **odezva ani prostředky se nezměnily**: P95 na serveru 6,5 milisekundy, procesor webu v průměru dvě procenta. Většina odpovědí jsou 400, protože RESTler data rozbíjí, a **to je správné odmítnutí, ne chyba**. `[KLIK]` Jeho čtyři nálezy jsou stejné: **API ignoruje neznámý parametr v URL**. To je návrhové rozhodnutí, ne chyba.

## 16 · Nalezené chyby a reprodukce (živá ukázka)

*7:57–9:35 · cca 98 s*

Skutečnou chybu našla až **kontrola dat: po přerušeném fuzzingu deset objednávek bez položek**. Po plném běhu nula, protože **RESTler po sobě uklidil**. Příčina je kaskádové mazání, ukážu to. [UKÁZKA asi 45 s, produkt a objednávka jsou připravené předem: 1) v terminálu consistency.sql → 0; 2) Swagger jako dodavatel: DELETE /products/{id} → 204; 3) znovu consistency.sql → 1.] Kontrola nula. Smažu produkt, **API vrátí 204**, a kontrola jedna: **objednávka za sto padesát korun bez položek**. `[KLIK]` Druhou chybu jsem našel v kódu: **catch na PDOException nic nechytí**, chybí import, takže se neprovede rollback. `[KLIK]` K tomu tři výkonové problémy z předchozí části.

## 17 · Jak monitoring pomohl

*9:35–10:04 · cca 29 s*

**Monitoring neřekl jen že, ale proč**: spany SQL ukázaly N+1, procesy proti procesoru ukázaly, že **víc výkonu by nepomohlo**, a trace_id vedlo ke konkrétnímu požadavku. `[KLIK]` **Frontu před aplikací ale neviděl**, proto se musí měřit **server i klient**.

## 18 · Limity testování a návrhy na zlepšení

*10:04–10:31 · cca 27 s*

Limity: **vše běželo na jednom notebooku**, takže platí poměry a bod zlomu, ne absolutní čísla. `[KLIK]` Opravil bych **nejdřív obě chyby v kódu**, pak **Apache v režimu event s PHP-FPM** a položky objednávek jedním dotazem.

## 19 · Závěr

*10:31–10:53 · cca 22 s*

Shrnuto: **nula odpovědí 5xx ve všech testech**, limity jsou v konfiguraci serveru a v integritě dat. A z monitoringu si odnáším, že **jedna strana nestačí**. Děkuju, rád odpovím na otázky.

---

Tento soubor se generuje ze `src/slides.js` příkazem `npm run scenar`. Text upravuj tam.
