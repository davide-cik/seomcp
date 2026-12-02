# Changelog

## 0.1.81 — 2026-12-02

- 0.1.80 pubblicata su npm: versione aggiornata su sito e SEO Audit.

## 0.1.80 — 2026-12-02

- **Archivio di domande: da 108 a 120** (37 senza credenziali), con le domande dei prompt e dei tool più recenti: pagina non indicizzata, redirect per i 404 con traffico, dati ora per ora, mercati esteri, traffico che Analytics non vede, domande degli utenti (`gsc_question_queries`) e risposta in apertura (`aeo_answer_check`), schede prodotto con più ricavi, insight di Lighthouse 13, stato degli URL e salute su Bing (`bing_url_info`). La domanda "prima del lancio" ora verifica anche la risposta alla domanda principale.

## 0.1.79 — 2026-12-02

- 0.1.78 pubblicata su npm: versione aggiornata su sito e SEO Audit.

## 0.1.78 — 2026-12-02

- **Tre prompt**: `visite-reali` (visite di Cloudflare contro sessioni di Analytics, giorno per giorno: quanto traffico non vede Analytics), `link-in-entrata` (link in entrata secondo Bing accanto al traffico da Google: pagine forti e pagine da promuovere) e `schede-prodotto` (dati strutturati Product, immagini, velocità reale e ricavi organici delle schede di un e-commerce). 33 prompt.

## 0.1.77 — 2026-12-02

- 0.1.76 pubblicata su npm: versione aggiornata su sito e SEO Audit.

## 0.1.76 — 2026-12-02

- **Cinque prompt**: `pagina-non-indicizzata` (perché una pagina non è su Google: ispezione URL, noindex, canonical, sitemap, link interni, confronto con Bing), `controllo-pre-pubblicazione` (tecnico, dati strutturati, GEO e risposta alla domanda principale prima del lancio), `contenuti-da-aggiornare` (pagine invecchiate che perdono traffico sull'anno), `salute-su-bing` (scansione, indice, URL chiave e link in entrata su Bing) ed `errori-da-sistemare` (404 e 5xx dei visitatori veri con i redirect 301 da creare). 30 prompt.

## 0.1.75 — 2026-12-02

- 0.1.74 pubblicata su npm: versione aggiornata su sito e SEO Audit.

## 0.1.74 — 2026-12-02

- **`psi_analyze` con Lighthouse 13** (in PageSpeed Insights da ottobre 2025): molti audit di performance sono stati sostituiti dagli "insight", che indicano il risparmio in `metricSavings` (FCP, LCP, INP, TBT, CLS) e non più in `details.overallSavingsMs`. Le correzioni principali (risorse che bloccano il rendering, immagini, scoperta dell'LCP, latenza del documento…) mancavano dall'elenco: ora ci sono, con `metricSavings`, il flag `insight` e la versione di Lighthouse nella risposta. Gli audit classici restano supportati.
- **Analytics**: i report restituiscono `dataQuality` quando Analytics segnala dati troncati (`dataTruncationReasons`, Data API, settembre 2026), righe raggruppate in "(other)", campionamento o il motivo di un report vuoto. In `ga_report`, `ga_organic_landing_pages`, `ga_compare_periods` e `ga_ai_referrals`.

## 0.1.73 — 2026-12-02

- 0.1.72 pubblicata su npm: versione aggiornata su sito e SEO Audit.

## 0.1.72 — 2026-12-02

- **`bing_url_info`** (issue #2): stato di un URL nell'indice di Bing con `GetUrlInfo` (scoperta, ultima scansione, risposta HTTP, dimensione, link, URL figli per `domain:`), con il secondo tentativo con l'URL tra virgolette come nell'esempio ufficiale. 37 tool.
- **Search Console oltre 25.000 righe** (issue #4): `GscClient.queryAll()` ripete la richiesta aumentando `startRow` fino a un tetto (default 100.000); in `gsc_performance` le opzioni `fetchAll` e `maxRows`.

## 0.1.71 — 2026-12-02

- Test della traduzione degli errori di Google per Search Console (401, 403, 429, errore generico) passando da `GscClient` (issue #5).

## 0.1.70 — 2026-12-02

- 0.1.69 pubblicata su npm: versione aggiornata su sito e SEO Audit.

## 0.1.69 — 2026-12-02

- **Quattro prompt** per le novità dell'API di Search Console: `brand-e-non-brand` (traffico di brand e non brand con la classificazione di Google, con il nome del brand come riserva se la proprietà non è idonea), `ricerca-visiva` (Google Lens e Cerchia e cerca accanto a Google Immagini, con il controllo delle immagini), `ultime-ore` (clic e impressioni ora per ora, con le ore ancora parziali segnalate) e `mercati-esteri` (un gruppo di paesi a confronto con l'Italia, con gli hreflang). 25 prompt in tutto.

## 0.1.68 — 2026-12-02

- 0.1.67 pubblicata su npm: versione aggiornata su sito e SEO Audit.

## 0.1.67 — 2026-12-02

- **Search Console, novità dell'API (16 novembre 2026)** in `gsc_performance` e `gsc_compare_periods`: dimensione e filtro `brandedClassification` (ricerche con il brand e senza, secondo Google; solo proprietà idonee, dati dal 21 febbraio 2026), `searchType: webMultimodal` (Google Lens, Cerchia e cerca, immagini caricate), `countries` e `devices` per più paesi o dispositivi in una richiesta (`filterLists`); in `gsc_performance` anche `dataState` e la dimensione `hour` per le ultime ore, con i metadati sui dati ancora parziali. Controlli sui vincoli dell'API con messaggi chiari.
- I clic e il CTR di AI Overviews e AI Mode (report Generative AI di Search Console dal 1° dicembre 2026) non sono nell'API: le note di `ga_ai_referrals`, dei prompt e della documentazione indicano dove guardarli. Prompt `calo-traffico` e `report-mensile` con la divisione brand/non brand.

## 0.1.66 — 2026-10-12

- 0.1.65 pubblicata su npm: versione aggiornata su sito e SEO Audit.

## 0.1.65 — 2026-10-12

- AEO: "tai chi", "thai chi", "tai-chi", "chi kung", "qi gong" non sono più scambiati per domande (il "chi" interno non è un interrogativo), e nemmeno una ricerca di una parola sola ("come", "chi") senza punto interrogativo. Riguarda `gsc_question_queries` e il tipo di domanda in `aeo_answer_check`; il filtro RE2 verso Search Console resta invariato. Segnalato su un sito di Tai Chi, dove 8 delle prime 10 "domande" erano falsi positivi.

## 0.1.64 — 2026-10-12

- 0.1.63 pubblicata su npm: versione aggiornata su sito e SEO Audit (nuovi check Wikidata e Common Crawl).

## 0.1.63 — 2026-10-12

- `geo_common_crawl`: le letture di robots.txt, che Common Crawl indicizza insieme alle pagine e che per i domini grandi riempivano il campione, non contano più come pagine. Primo tentativo con il filtro dell'indice che le esclude, secondo senza; nuovo campo `robotsTxtCaptures`.

## 0.1.62 — 2026-10-12

- 0.1.61 pubblicata su npm (AEO): tolti i badge «in arrivo», versione aggiornata su sito e SEO Audit. CLAUDE.md: si pubblica sempre su npm a fine lavoro.

## 0.1.61 — 2026-10-12

- **AEO**: `gsc_question_queries` (le domande vere degli utenti da Search Console, con filtro regex, raggruppate per tipo e per pagina, con la forma di risposta adatta) e `aeo_answer_check` (la pagina risponde a una domanda? sezione, posizione, prima frase, lunghezza, elenchi, tabelle, leggibilità, FAQPage/QAPage).
- `geo_page_sections`: indice di leggibilità Gulpease per sezione e per pagina.
- Prompt `ottimizza-risposte`. 36 tool, 21 prompt. Sito: pagina `/aeo/`, voce in Novità, card AEO nella home.

## 0.1.60 — 2026-10-12

- 0.1.59 pubblicata su npm (108 domande come risorse MCP): versione aggiornata su sito e SEO Audit.

## 0.1.59 — 2026-10-12

- **Archivio di 108 domande** (22 nuove): e-commerce e attività locali, incroci tra Search Console, Analytics, Bing e Cloudflare, visibilità nelle AI, report per il cliente; 36 senza credenziali.
- Sito: la home racconta tutte le fonti (titolo, testo d'apertura, meta e dati strutturati), con tre nuove domande d'esempio e le risposte dimostrative (visite dagli assistenti AI, crawler AI reali, entità). Pagina Novità: voce sulle 108 domande, tolta quella sulla pubblicazione da GitHub.

## 0.1.58 — 2026-10-12

- 0.1.57 pubblicata su npm (ga_ai_referrals, geo_entity, geo_common_crawl, bing_crawl e i due nuovi prompt): tolti i badge «in arrivo», versione aggiornata su sito e SEO Audit.

## 0.1.57 — 2026-10-12

- Sito: pagina `/novita/` con le novità in ordine, dalla più recente alla prima versione, ciascuna con il link alla pagina dedicata; il menu «Novità» porta alla pagina. I nuovi tool non ancora su npm sono segnati «in arrivo».

## 0.1.56 — 2026-10-12

- **`ga_ai_referrals`**: visite dagli assistenti AI (ChatGPT, Perplexity, Gemini, Copilot, Claude, Le Chat, DeepSeek, Grok e altri) in Google Analytics, per assistente: sessioni, coinvolgimento, conversioni, ricavi, pagine di destinazione, confronto con il periodo prima e quota sul traffico totale.
- **`geo_entity`**: il brand è un'entità riconosciuta su Wikidata (senza credenziali) e nel Knowledge Graph di Google (API key di PageSpeed con la Knowledge Graph Search API)? Sito ufficiale, Wikipedia, profili, e i sameAs dell'Organization nei dati strutturati del sito.
- **`geo_common_crawl`**: le pagine del sito sono in Common Crawl, l'archivio con cui si addestrano molti modelli? Pagine, home e risposte negli ultimi crawl; l'indice pubblico è spesso lento e ogni crawl riporta il suo esito.
- **`bing_crawl`**: scansione secondo Bing (GetCrawlStats e GetCrawlIssues): pagine scansionate e nell'indice giorno per giorno, risposte, blocchi di robots.txt e URL con problemi. Usato anche nel prompt `controllo-migrazione`.
- Prompt `traffico-dalle-ai` e `le-ai-sanno-chi-sono`. 34 tool, 20 prompt, 86 domande nell'archivio (11 nuove). Sito: tool, prompt, pagine GA, GEO e Cloudflare, credenziali (la API key può abilitare anche il Knowledge Graph).

## 0.1.55 — 2026-10-12

- 0.1.54 pubblicata su npm (README con Cloudflare): versione aggiornata su sito e SEO Audit.

## 0.1.54 — 2026-10-12

- README (italiano e inglese): Cloudflare tra le credenziali, con il link alla pagina `/cloudflare/` e la nota sul filtro IP facoltativo.

## 0.1.53 — 2026-10-12

- 0.1.52 pubblicata su npm (stesso codice della 0.1.48): versione aggiornata su sito e SEO Audit.

## 0.1.52 — 2026-10-12

- Sito (`/cloudflare/` e `/credenziali/`): il filtro IP del token Cloudflare è facoltativo; con IP dinamico (connessioni domestiche) va lasciato vuoto.

## 0.1.51 — 2026-10-12

- Sito: pagina `/cloudflare/` (cosa chiedere, i 3 tool, crawler AI tra permesso e realtà, attivazione in 3 passi, limiti dei dati), prima voce del menu «Novità» (ora 6). La card Cloudflare della home e il gruppo in `/tool/` puntano alla nuova pagina; aggiunta alla sitemap.

## 0.1.50 — 2026-10-12

- Sito: versione pubblicata su npm nella home (con link alle novità e alla provenienza) e nel footer di tutte le pagine. `build-site.py` la legge da npm a ogni rigenerazione.

## 0.1.49 — 2026-10-12

- CLAUDE.md e RELEASING.md: Trusted Publisher funzionante, errori del primo rilascio e come risolverli.

## 0.1.48 — 2026-10-12

- Prima pubblicazione automatica da GitHub con npm Trusted Publishing (provenienza del pacchetto inclusa). Nessuna modifica al codice rispetto alla 0.1.46.

## 0.1.47 — 2026-10-12

- La 0.1.46 è su npm (pubblicata a mano con token): tolti dal sito i badge «in arrivo». CLAUDE.md e RELEASING.md aggiornati (il token npm resta in `~/.npmrc`).

## 0.1.46 — 2026-10-12

- Workflow di pubblicazione con log dettagliato di npm (la 0.1.45 non è stata pubblicata: scambio OIDC fallito).
- **Rilascio su npm** (primo con la pubblicazione automatica da GitHub) di tutte le novità dalla 0.1.36: Cloudflare (`cf_traffic`, `cf_ai_crawlers`, `cf_errors`), `bing_inbound_links`, `seomcp_guida`, 10 prompt nuovi (18 in tutto) e la guida ai prompt `seomcp://prompt`.

## 0.1.44 — 2026-10-12

- CLAUDE.md: stato del rilascio aggiornato.

## 0.1.43 — 2026-10-12

- Sito: badge «in arrivo» su tool e prompt non ancora pubblicati su npm (Cloudflare, `bing_inbound_links`, `seomcp_guida` e 10 prompt), con una nota nella home. L'elenco è `IN_ARRIVO` in `scripts/build-site.py`.

## 0.1.42 — 2026-10-12

- README (italiano e inglese): Cloudflare aggiunto all'elenco delle fonti nell'introduzione.

## 0.1.41 — 2026-10-12

- **Cloudflare** (token in sola lettura, anche piano gratuito): `cf_traffic` (visite reali, anche di chi rifiuta i cookie), `cf_ai_crawlers` (crawler AI che passano davvero e su quali pagine), `cf_errors` (404 e 5xx visti dai visitatori). Nuovo passaggio in `seomcp setup`, in `doctor` e nella pagina Credenziali.
- **`bing_inbound_links`**: link in entrata secondo Bing (pagine più linkate, domini di provenienza, testi dei link). Fotografia attuale: l'API di Bing non ha lo storico.
- Prompt `ai-che-leggono-il-sito`: crawler AI reali (Cloudflare) a confronto con i permessi di robots.txt. 18 prompt, 30 tool, 75 domande nell'archivio.

- **9 nuovi prompt sui dati** (Search Console, Analytics, Bing, Core Web Vitals): `calo-traffico`, `opportunita-distanza-di-tiro`, `title-description-ctr`, `cannibalizzazione`, `traffico-che-non-converte`, `report-mensile`, `piano-core-web-vitals`, `controllo-migrazione`, `google-vs-bing`. In tutto 17 prompt.
- Tool **`seomcp_guida`**: restituisce i prompt divisi per obiettivo, così l'assistente risponde a «cosa posso chiedere?» in qualsiasi client. 26 tool in tutto.
- **Guida ai prompt** divisa per obiettivo (capire i dati, migliorare i risultati, farsi citare dalle AI, controlli e correzioni) come risorsa MCP `seomcp://prompt` e nella pagina `/prompt/` del sito.
- Test: ogni prompt cita solo tool esistenti; la guida copre tutti i prompt registrati.

## 0.1.36 — 2026-10-09

- **Archivio di 71 domande pronte**, in 10 temi, come risorse MCP (`seomcp://domande` e `seomcp://domande/<tema>`) e nella cartella `domande/` del repository. Ogni domanda indica le credenziali necessarie, i tool usati e cosa aspettarsi; un test verifica che usino solo tool esistenti.

## 0.1.33 — 2026-10-09

- **Pubblicato su npm** come [`@contentisking/seomcp`](https://www.npmjs.com/package/@contentisking/seomcp): l'installazione diventa `npx -y @contentisking/seomcp`, senza git e senza compilare. `seomcp setup`, sito, README e guide usano il pacchetto npm.

## 0.1.32 — 2026-10-09

- **Configurazione guidata** `seomcp setup`: domande una alla volta, link diretti alle console di Google e Bing, prova immediata di ogni credenziale, scelta di proprietà e siti predefiniti. Le credenziali vanno in `config.json` (permessi 600) e seomcp viene aggiunto all'assistente scelto senza chiavi nei suoi file, con copia di sicurezza dei file modificati. Supporta Claude Code, Claude Desktop, ChatGPT e Codex, GitHub Copilot (VS Code e CLI), Gemini CLI e Mistral Vibe.
- Link delle console verificati sulla documentazione ufficiale: service account con scelta del progetto, elenco dei client OAuth, amministrazione di Analytics, revoca degli accessi da `myaccount.google.com/linkedapps`.
- Sito: pagine `/credenziali/` e `/prompt/`.

## 0.1.28 — 2026-09-29

- Sito: le domande di "Cosa puoi chiedere" aprono una chat laterale con una risposta d'esempio (dati di fantasia) e il link per richiedere l'integrazione in CMS ed e-commerce.

## 0.1.27 — 2026-09-29

- Sito: pagina `/tecnico/` per i controlli tecnici, nel menu "Novità" (ora 5 voci).

## 0.1.26 — 2026-09-29

- Libreria: `checkUrlStatus` (stato di un URL senza seguire i redirect) e `analyzeHreflang` esportate come funzioni autonome.

## 0.1.25 — 2026-09-29

- **Controlli tecnici**: 2 nuovi tool senza credenziali.
  - `tech_page_audit`: catena di redirect, TTFB, peso e compressione, indicizzabilità, canonical, meta, viewport, hreflang (codici, x-default, autoreferenza, link di ritorno a campione), Open Graph e Twitter, immagini, gerarchia dei titoli, link, header di sicurezza.
  - `tech_site_check`: sitemap (indice, URL, lastmod, duplicati, altri domini), campione di URL, pagina 404 (soft 404), link interni rotti o reindirizzati.
- Prompt `audit-tecnico`.
- `fetchPage` misura il TTFB; l'estrattore HTML raccoglie hreflang, immagini e tutti i titoli.
- Sito: la sezione dei tool della landing è un elenco semplice; aggiunta l'area "Controlli tecnici".

## 0.1.24 — 2026-09-29

- Sito: corretti i testi "Richiede" della pagina `/tool/`.

## 0.1.23 — 2026-09-29

- Sito: nella landing i tool sono riassunti in sei aree; il dettaglio di tutti i 23 tool e 7 prompt è nella nuova pagina `/tool/`.

## 0.1.22 — 2026-09-29

- Libreria: esportate anche `fetchPage`, `isPrivateIp`, `parseRobots`, `botAccess`, `AI_BOTS`, `analyzeLlmsTxt`, `jsonLdNodes`, `domainInfo`, `httpsInfo`, `registeredDomain`, `siteTrust`, `extractPage`.
- Il pacchetto si può caricare anche con `require()` da progetti CommonJS (Node 22+).

## 0.1.21 — 2026-09-28

- Sito: le novità sono raggruppate in un unico menu a tendina "Novità" (schema.org, GEO/AEO, Core Web Vitals, Google Analytics 4), che funziona anche senza JavaScript e si chiude con Esc o cliccando fuori.

## 0.1.20 — 2026-09-28

- **Validatore schema.org** (`schema_validate`), su URL o JSON-LD incollato, in locale:
  - sintassi (JSON, `@context`, `@type`, `@graph`, riferimenti `@id`);
  - vocabolario ufficiale schema.org 30.1 incluso nel pacchetto: tipi e proprietà esistenti e ammessi (con ereditarietà), formati di date, URL ed enumerazioni, termini superati, refusi con correzione suggerita;
  - requisiti di Google per 14 tipi di risultati avanzati, applicando la regola più specifica;
  - coerenza con la pagina: date, FAQ visibili, headline e H1.
- Prompt `correggi-dati-strutturati`: valida, spiega e propone il JSON-LD corretto, ricontrollandolo.
- Script `npm run schema:update` per aggiornare il vocabolario.
- Sito: pagina `/schema/` con etichetta "Novità"; guida `docs/schema-validator.md`.

## 0.1.19 — 2026-09-28

- **GEO e AEO**: 3 tool di misura oggettiva, senza credenziali:
  - `geo_ai_access`: permessi dei crawler AI da robots.txt (RFC 9309), divisi per scopo; llms.txt, Content Signals, TDMRep, meta robots e X-Robots-Tag;
  - `geo_page_metrics`: struttura, risposta in apertura, sezioni, dati, freschezza, autore, fonti, dati strutturati, entità; per il sito HTTPS ed età del dominio (RDAP, WHOIS per i .it);
  - `geo_page_sections`: il testo diviso per sezioni, con le misure di ciascuna.
- **6 prompt** narrativi: audit GEO, domande degli utenti, confronto concorrenti, permessi AI, passaggio citabile, piano editoriale.
- Scaricamento sicuro delle pagine: blocco di indirizzi locali e privati anche dopo i redirect (controllo al momento della connessione), limiti di dimensione, tempo e redirect.
- Nuova dipendenza `htmlparser2` per leggere l'HTML.
- Sito: pagina `/geo/` con etichetta "Novità"; menu adattivo su schermi medi; guida `docs/geo.md`.

## 0.1.18 — 2026-09-28

- **Core Web Vitals e PageSpeed**: 3 nuovi tool (`crux_query`, `crux_history`, `psi_analyze`) basati su Chrome UX Report e PageSpeed Insights, con `PageSpeedClient` esportato come libreria.
- Nuova variabile `SEOMCP_GOOGLE_API_KEY` (API key gratuita, dati pubblici); `doctor` la verifica.
- Messaggio dedicato per API key Google non valida.
- Sito: pagina `/core-web-vitals/` con etichetta "Novità"; guida `docs/pagespeed-setup.md`.

## 0.1.17 — 2026-09-28

- Sito: tutti i link esterni si aprono in una nuova scheda.

## 0.1.16 — 2026-09-28

- **Google Analytics 4**: 5 nuovi tool in sola lettura (`ga_list_properties`, `ga_report`, `ga_organic_landing_pages`, `ga_compare_periods`, `ga_realtime`), con `GaClient` esportato anche come libreria.
- Stesse credenziali Google di Search Console; scope aggiunto `analytics.readonly`. Chi usa OAuth deve ripetere `auth google`.
- `doctor` controlla anche Analytics (facoltativo); nuova variabile `SEOMCP_GA_PROPERTY`.
- Errori Google più precisi: API non abilitata, permessi mancanti e scope insufficiente ora danno indicazioni diverse (prima un'API disabilitata veniva segnalata come permesso mancante).
- Sito: pagina dedicata `/google-analytics/` con etichetta "Novità" nel menu; guida `docs/google-analytics-setup.md`.

## 0.1.15 — 2026-09-28

- Guide riorganizzate: una pagina per AI (Claude, ChatGPT, GitHub Copilot, Gemini, Mistral), con una sezione per ogni prodotto.
- Lista degli assistenti semplificata: solo i nomi.
- Redirect 301 dalle vecchie pagine per prodotto e pagina 404 personalizzata (`deploy/nginx-seomcp-extra.conf`).

## 0.1.14 — 2026-09-28

- llms.txt: rimosso il link al pacchetto npm non ancora pubblicato.

## 0.1.13 — 2026-09-28

- Landing convertita agli include SSI; il passo 2 porta alle guide dei singoli assistenti.
- Link a Zuzai in una nuova scheda.
- Correzioni mobile: percorso di navigazione visibile, pulsante Copia che non copre il codice.

## 0.1.12 — 2026-09-28

- Guide di installazione dedicate per ogni assistente in `site/installa/`: Claude Code, Claude Desktop, ChatGPT e Codex, GitHub Copilot (VS Code e CLI), Gemini CLI, Mistral Vibe CLI.
- Intestazione, footer e griglia degli assistenti come include SSI in `site/_partials/`; generatore `scripts/build-site.py`.
- README: configurazioni per tutti i client e link alle guide.
- Nginx: `ssi on` e partial accessibili solo via include.

## 0.1.11 — 2026-09-28

- Landing: il link a Zuzai torna alla home.

## 0.1.10 — 2026-09-28

- Landing: il link a Zuzai porta alla registrazione con codice referral SEOMCP.

## 0.1.9 — 2026-09-28

- Landing: riga nel footer che presenta Zuzai, l'URL shortener di Content is King.

## 0.1.8 — 2026-09-28

- Landing: "Licenza MIT · GitHub" allineato a destra nel footer.

## 0.1.7 — 2026-09-28

- Landing: footer "Piattaforma MCP sviluppata in Italia", con licenza e GitHub sulla stessa riga.

## 0.1.6 — 2026-09-28

- Landing e README: installazione da GitHub (`github:davide-cik/seomcp`) in attesa della pubblicazione su npm.
- Landing: le ancore del menu non finiscono più sotto l'intestazione fissa.

## 0.1.5 — 2026-09-28

- Script `prepare`: il pacchetto si può installare direttamente da GitHub (`npx -y github:davide-cik/seomcp`), la build avviene durante l'installazione.

## 0.1.4 — 2026-09-28

- Documentato che le versioni web di Claude e ChatGPT non sono supportate (accettano solo server MCP remoti).

## 0.1.3 — 2026-09-28

- Ragione sociale esatta (Content is King Srl) in `LICENSE` e nel campo `author` di `package.json`.

## 0.1.2 — 2026-09-28

- Supporto documentato per ChatGPT (app desktop e Codex) oltre a Claude: istruzioni in landing e README, configurazione `~/.codex/config.toml`.
- Footer della landing con i dati di Content is King Srl.

## 0.1.1 — 2026-09-28

- Landing statica per seomcp.contentisking.guru in `site/`: nessuna risorsa esterna, nessun tracker, tema chiaro/scuro, JSON-LD, sitemap, llms.txt.
- Configurazione Nginx e istruzioni di deploy in `deploy/`.

## 0.1.0 — non ancora pubblicata

- Prima versione: server MCP (stdio) e libreria.
- Search Console: `gsc_list_sites`, `gsc_performance`, `gsc_compare_periods`, `gsc_striking_distance`, `gsc_inspect_url`, `gsc_list_sitemaps`.
- Bing Webmaster: `bing_list_sites`, `bing_query_stats`, `bing_page_stats`, `bing_keyword_stats`.
- Autenticazione Google tramite service account oppure OAuth con client dell'utente (loopback + PKCE), scope in sola lettura.
- Comando `doctor` per diagnosticare la configurazione.
