# Délicious pod zátěží

Prezentace 2. samostatné práce z předmětu **KIV/PTE – Pokročilé testování** (ZČU FAV): monitoring s OpenTelemetry, zátěžové testy v k6 a fuzzing REST API RESTlerem nad webovou aplikací Délicious (semestrální práce z KIV/WEB). Prezentace 16. 12. 2026, plán **10:30 min** (dvě živé ukázky započítané), 19 slidů.

Autor: Oldřich Jan Švehla.

Text k přednesu je v [`SCENAR.pdf`](SCENAR.pdf) (náhledy slidů, časový plán, zvýrazněné klíčové věty, příprava a možné otázky) a v [`SCENAR.md`](SCENAR.md). `[UKÁZKA …]` v textu = co v tu chvíli ukázat v Kibaně / Swaggeru.

## Pokrytí zadání

| Bod zadání | Slidy |
| --- | --- |
| Popis testované aplikace a architektury | 04 Testovaná aplikace, 05 Architektura |
| Monitorovací infrastruktura | 05 Architektura, 06 Monitoring |
| Ukázky dashboardů | 06 Monitoring + živá ukázka v Kibaně, 11 Stress |
| Zátěžové scénáře a parametry | 08 Scénáře |
| Grafy a vyhodnocení zátěžových testů | 09 Výsledky, 10 Tři stopy, 11 Stress, 12 Spike |
| Konfigurace RESTleru a průběh fuzzingu | 14 RESTler, 15 Průběh fuzzingu |
| Nalezené chyby a reprodukce | 16 Nalezené chyby (+ živá ukázka) |
| Jak monitoring pomohl | 17 Jak monitoring pomohl |
| Limity testování a návrhy na zlepšení | 18 Limity a návrhy |

Čísla pochází z měření 6.–7. 12. 2026 (souhrny k6 a exporty z Elasticsearch ve složce `k6/results` semestrálky, vyhodnocení ve `VYSLEDKY.md`).

## Ovládání

| Klávesa | Akce |
| --- | --- |
| → / mezerník / Enter / PgDn | další krok |
| ← / PgUp / Backspace | předchozí krok |
| Home / End | první / poslední slide |
| F | celá obrazovka |
| N | poznámky přímo pod slidem |
| P | režim řečníka v novém okně (poznámky, časovač, náhled dalšího kroku) |

Klik do pravé části slidu = dál, do levé třetiny = zpět. URL nese pozici (`#/11/1` = slide 11, krok 1).

**PDF / záloha bez internetu:** otevři `/?print` a dej Ctrl+P → Uložit jako PDF (okraje žádné, grafika na pozadí zapnutá).

## Vývoj

```bash
npm install
npm run dev         # http://localhost:5173
npm run build       # výstup do dist/
npm run scenar      # přegeneruje SCENAR.md z poznámek ve src/slides.js
npm run scenar:pdf  # po buildu vygeneruje SCENAR.pdf (potřebuje Playwright s Chromiem)
```

Obsah slidů i poznámky jsou v `src/slides.js`, logika v `src/main.js`, vzhled v `src/style.css`. Kostra (vzhled, přechody, režim řečníka, scénář) je převzatá z mého referátu [coordinated-omission](https://coordinated-omission.vercel.app/).

## Nasazení na Vercel

1. Na [vercel.com/new](https://vercel.com/new) zvol **Import Git Repository** a vyber tenhle repozitář.
2. Framework se rozpozná sám (**Vite**): build `npm run build`, výstup `dist`.
3. **Deploy.** Každý další `git push` do `main` se nasadí automaticky.
