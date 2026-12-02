import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { REGOLE, text } from './geo.js';

/**
 * Prompt sui dati: Search Console, Analytics, Bing e Core Web Vitals.
 * Ogni prompt dice quali tool usare, in che ordine e in che forma restituire il risultato;
 * se una fonte non è configurata l'assistente lo dice e prosegue con quello che ha.
 */

const sito = z.string().optional().describe('Proprietà Search Console (es. sc-domain:esempio.it). Se omessa usa quella predefinita.');
const giorni = z.string().optional().describe('Periodo in giorni, default 28');

const NON_CONFIGURATA = 'Se una fonte non è configurata, chiama seomcp_status, dillo all\'utente in una riga e prosegui con le fonti disponibili.';

export function registerDatiPrompts(server: McpServer): void {
  server.registerPrompt(
    'calo-traffico',
    {
      title: 'Perché sto perdendo traffico?',
      description: 'Trova pagine e query in calo, distingue tra meno impressioni, CTR più basso o posizioni peggiori, e controlla indicizzazione e Core Web Vitals delle pagine colpite.',
      argsSchema: { sito, giorni },
    },
    ({ sito: s, giorni: g }) =>
      text(`Diagnostica il calo di traffico organico${s ? ` della proprietà ${s}` : ''}.

1. Con gsc_compare_periods (ultimi ${g ?? '28'} giorni contro il periodo precedente, poi contro lo stesso periodo dell'anno prima) trova le pagine e le query che perdono più clic.
2. Per le 5 pagine che perdono di più, scomponi il calo con gsc_performance: meno impressioni (domanda o visibilità), CTR più basso (snippet o risultati concorrenti) o posizione peggiore (ranking). Con gsc_compare_periods e la dimensione brandedClassification controlla anche se cala il traffico di brand (notorietà) o quello non brand (SEO); se la proprietà non è idonea non ci sono righe, e si va avanti senza.
3. Per le stesse pagine controlla gsc_inspect_url (indicizzazione, canonical scelto da Google) e, se disponibile, crux_query (Core Web Vitals reali).
4. Distingui le cause probabili: stagionalità (presente anche l'anno prima), problema tecnico, perdita di posizioni, cambio dei risultati di Google.
5. Chiudi con una tabella: pagina, clic persi, causa probabile, dato che la dimostra, azione consigliata.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'opportunita-distanza-di-tiro',
    {
      title: 'Opportunità a distanza di tiro',
      description: 'Prende le query in posizione 4-20, legge le pagine che si posizionano e propone cosa aggiungere a ciascuna per salire.',
      argsSchema: { sito, giorni: z.string().optional().describe('Periodo in giorni, default 90') },
    },
    ({ sito: s, giorni: g }) =>
      text(`Trova le ottimizzazioni più rapide${s ? ` per la proprietà ${s}` : ''}.

1. Con gsc_striking_distance (ultimi ${g ?? '90'} giorni) prendi le query in posizione 4-20 ordinate per impressioni e raggruppale per pagina.
2. Scegli le 5 pagine con più potenziale (impressioni delle query vicine alla prima pagina).
3. Per ognuna leggi il contenuto con geo_page_sections e verifica se le query trovano una risposta esplicita: nei titoli, nell'apertura, in una sezione dedicata.
4. Per ogni pagina proponi interventi concreti: sezioni da aggiungere o ampliare con il loro titolo H2, domande da coprire, title e description più aderenti alle query.
5. Chiudi con una tabella: pagina, query principali, posizione media, impressioni, intervento, sforzo stimato.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'title-description-ctr',
    {
      title: 'Title e description che non convincono',
      description: 'Trova le pagine con un CTR più basso del normale per la loro posizione e propone title e description riscritti.',
      argsSchema: { sito, giorni },
    },
    ({ sito: s, giorni: g }) =>
      text(`Migliora il CTR da Google${s ? ` per la proprietà ${s}` : ''}.

1. Con gsc_performance (dimensione page, ultimi ${g ?? '28'} giorni, 500 righe) prendi impressioni, clic, CTR e posizione media.
2. Confronta il CTR di ogni pagina con quello tipico della sua posizione (riferimento orientativo: circa 25-30% in prima posizione, 12-15% in seconda, 8-10% in terza, 2-5% tra la quarta e la decima) e scegli le 10 pagine con più impressioni e CTR molto sotto l'atteso.
3. Per ognuna leggi title e description attuali con tech_page_audit e le query principali con gsc_performance (dimensione query, filtro sulla pagina).
4. Proponi un nuovo title (30-60 caratteri, query principale all'inizio) e una nuova description (70-160 caratteri, beneficio concreto e invito all'azione), spiegando in una riga perché funzionerebbe meglio.
5. Chiudi con una tabella: pagina, CTR attuale e atteso, title attuale → proposto, description proposta.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'cannibalizzazione',
    {
      title: 'Pagine in concorrenza tra loro',
      description: 'Trova le query per cui si posizionano più pagine del sito e indica quale tenere come principale e cosa fare delle altre.',
      argsSchema: { sito, giorni: z.string().optional().describe('Periodo in giorni, default 90') },
    },
    ({ sito: s, giorni: g }) =>
      text(`Cerca la cannibalizzazione delle keyword${s ? ` nella proprietà ${s}` : ''}.

1. Con gsc_performance (dimensioni query e page, ultimi ${g ?? '90'} giorni, 5000 righe) trova le query per cui compaiono due o più pagine del sito con impressioni significative.
2. Escludi i casi normali (la home insieme a una pagina interna per una query di brand) e tieni le query con più impressioni.
3. Per ogni caso indica la pagina più forte (clic, posizione, pertinenza) e cosa fare delle altre: unire i contenuti con un redirect 301, differenziarle su un intento diverso, oppure collegarle con link interni verso la principale.
4. Chiudi con una tabella: query, pagine in concorrenza con posizione e clic, pagina da tenere, azione.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'traffico-che-non-converte',
    {
      title: 'Traffico che non converte',
      description: 'Incrocia Search Console e Analytics: pagine con molti clic da Google ma poche conversioni, con ipotesi concrete leggendo la pagina.',
      argsSchema: { sito, giorni },
    },
    ({ sito: s, giorni: g }) =>
      text(`Trova le pagine che portano visite da Google ma non risultati${s ? ` per la proprietà ${s}` : ''}.

1. Con ga_organic_landing_pages (ultimi ${g ?? '28'} giorni) prendi sessioni, coinvolgimento, eventi chiave e ricavi delle pagine di destinazione organiche.
2. Con gsc_performance (dimensione page, stesso periodo) aggiungi clic e query principali di ciascuna pagina.
3. Scegli le 5 pagine con più traffico organico e il tasso di conversione o il coinvolgimento più bassi rispetto alla media del sito.
4. Per ognuna confronta l'intento delle query con il contenuto (geo_page_sections): chi cerca informazioni e trova una pagina di vendita, o il contrario; invito all'azione assente o nascosto; contenuto che non risponde.
5. Chiudi con una tabella: pagina, sessioni, conversioni, query principale, ipotesi, intervento proposto.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'report-mensile',
    {
      title: 'Report mensile per il cliente',
      description: 'Andamento su Google, pagine e query migliori e peggiori, conversioni organiche e tre azioni per il mese successivo, scritto per chi non fa SEO.',
      argsSchema: { sito, mese: z.string().optional().describe('Mese da raccontare, es. "settembre 2026". Default: gli ultimi 28 giorni') },
    },
    ({ sito: s, mese }) =>
      text(`Prepara un report SEO${s ? ` per la proprietà ${s}` : ''} relativo a ${mese ?? 'gli ultimi 28 giorni'}, da inviare a un cliente che non conosce la SEO.

1. Con gsc_compare_periods confronta il periodo con quello precedente e con lo stesso periodo dell'anno prima: clic, impressioni, CTR, posizione media.
2. Con gsc_performance trova le 5 query e le 5 pagine che crescono e quelle che calano di più. Se la proprietà è idonea, dividi i clic tra ricerche con il brand e senza (dimensione brandedClassification): per il cliente è il modo più chiaro di vedere il lavoro SEO.
3. Se Analytics è configurato, con ga_compare_periods e ga_organic_landing_pages aggiungi sessioni organiche, eventi chiave e ricavi.
4. Scrivi il report così: tre righe di sintesi in apertura; un paragrafo "Cosa è andato bene"; un paragrafo "Cosa tenere d'occhio"; una tabella con i numeri principali e la variazione; tre azioni per il mese successivo con il beneficio atteso.
5. Usa frasi brevi, niente gergo (se serve un termine tecnico spiegalo in parentesi) e numeri arrotondati.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'piano-core-web-vitals',
    {
      title: 'Piano per i Core Web Vitals',
      description: 'Dati reali degli utenti e andamento, poi il test di laboratorio sulle pagine peggiori, con le correzioni ordinate per risparmio.',
      argsSchema: { url: z.string().describe('Il sito (origine) o una pagina, es. https://www.esempio.it') },
    },
    ({ url }) =>
      text(`Prepara un piano per migliorare i Core Web Vitals di ${url}.

1. Con crux_query (mobile e desktop) leggi LCP, INP e CLS reali al 75° percentile con il giudizio; con crux_history guarda l'andamento delle ultime settimane.
2. Individua la metrica peggiore e il dispositivo su cui va peggio.
3. Con psi_analyze (mobile) testa la pagina e, se è un sito, anche 2-3 pagine tipo (una scheda, un articolo, una categoria), e raccogli le opportunità con il risparmio stimato.
4. Spiega la differenza tra dati reali (quelli che Google usa per il ranking) e test di laboratorio, se i due non coincidono.
5. Chiudi con un piano in ordine di impatto: intervento, metrica che migliora, risparmio stimato, difficoltà (bassa/media/alta), chi se ne occupa (sviluppatore, grafico, hosting).

Riferimenti: LCP buono sotto 2,5 s, INP sotto 200 ms, CLS sotto 0,1.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'controllo-migrazione',
    {
      title: 'Controllo dopo una migrazione',
      description: 'Dopo un cambio di dominio, di piattaforma o di URL: redirect, canonical, sitemap e indicizzazione delle pagine chiave, più il traffico prima e dopo.',
      argsSchema: {
        url: z.string().describe('La home del sito nuovo'),
        data: z.string().optional().describe('Data della migrazione, es. 2026-09-15'),
      },
    },
    ({ url, data }) =>
      text(`Controlla la migrazione del sito ${url}${data ? `, avvenuta il ${data}` : ''}.

1. Con tech_site_check verifica sitemap, campione di URL, pagina 404 e link interni rotti o reindirizzati.
2. Con gsc_performance individua le 10 pagine che portavano più clic prima della migrazione; per ognuna verifica con tech_page_audit la catena di redirect (un solo salto permanente verso la pagina giusta) e il canonical.
3. Con gsc_inspect_url controlla che le nuove pagine siano indicizzate e che Google scelga il canonical giusto.
4. Con gsc_compare_periods confronta clic e impressioni prima e dopo${data ? ` il ${data}` : ' la migrazione'}, separando le pagine migrate bene da quelle che hanno perso.
   Se Bing è configurato, con bing_crawl controlla anche come Bing scansiona il sito nuovo: redirect, errori 4xx e 5xx, pagine nell'indice.
5. Chiudi con una checklist: cosa è a posto, cosa correggere subito (redirect mancanti o a catena, canonical sbagliati, sitemap con vecchi URL, pagine non indicizzate), cosa monitorare nelle prossime settimane.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'google-vs-bing',
    {
      title: 'Google e Bing a confronto',
      description: 'Query e pagine dove i due motori divergono, con i volumi di ricerca di Bing: dove recuperare traffico e perché Bing conta anche per le AI.',
      argsSchema: { sito, giorni },
    },
    ({ sito: s, giorni: g }) =>
      text(`Confronta la visibilità su Google e su Bing${s ? ` per la proprietà ${s}` : ''} negli ultimi ${g ?? '28'} giorni.

1. Con gsc_performance (dimensione query, 500 righe) e bing_query_stats prendi impressioni, clic e posizione per query sui due motori.
2. Trova le query dove la differenza è più forte: buone su Google e deboli su Bing, e il contrario.
3. Fai lo stesso per le pagine con gsc_performance (dimensione page) e bing_page_stats.
4. Per le 5 query più promettenti su Bing controlla i volumi con bing_keyword_stats.
5. Spiega le cause possibili delle differenze (indicizzazione su Bing, sitemap inviata, segnali diversi) e ricorda che le ricerche Bing alimentano Copilot e altri assistenti AI.
6. Chiudi con una tabella: query o pagina, dati Google, dati Bing, azione.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'ai-che-leggono-il-sito',
    {
      title: 'Quali AI leggono davvero il mio sito?',
      description: 'Confronta i crawler AI che passano davvero sul sito (dati di Cloudflare) con quelli ammessi da robots.txt: chi legge cosa, chi è bloccato, quali pagine interessano ai motori AI.',
      argsSchema: { url: z.string().describe('Il sito, es. https://www.esempio.it'), giorni: z.string().optional().describe('Periodo in giorni, fino a 28, default 28') },
    },
    ({ url, giorni: g }) =>
      text(`Scopri quali motori AI leggono davvero ${url}.

1. Con cf_ai_crawlers (ultimi ${g ?? '28'} giorni) prendi i crawler AI che hanno visitato il sito: richieste, giorni attivi, pagine più lette, stati di risposta.
2. Con geo_ai_access leggi cosa permette robots.txt a ciascun bot, divisi tra addestramento, ricerca e risposte, lettura su richiesta.
3. Incrocia i due dati in una tabella: bot, azienda, scopo, permesso da robots.txt (sì/no), visite reali, pagine più lette.
4. Segnala le incoerenze: bot bloccati che passano comunque (robots.txt non rispettato, o user-agent falsificato), bot permessi che non passano mai, bot di risposta (OAI-SearchBot, PerplexityBot, ChatGPT-User…) che ricevono errori 403/404/5xx.
5. Indica quali pagine interessano di più ai motori AI e se sono quelle che il sito vorrebbe far citare; chiudi con 3 azioni.

Se Cloudflare non è configurato, usa solo geo_ai_access, spiega che senza i dati di traffico si vede solo cosa è permesso, e indica seomcp_status per attivarlo.

${REGOLE}`),
  );

  server.registerPrompt(
    'traffico-dalle-ai',
    {
      title: 'Quanto traffico mi portano le AI?',
      description: 'Visite da ChatGPT, Perplexity, Gemini, Copilot e dagli altri assistenti AI: quante sono, se crescono, su quali pagine arrivano e se convertono, messe accanto ai crawler AI che leggono il sito.',
      argsSchema: { url: z.string().optional().describe('Il sito, es. https://www.esempio.it (per leggere le pagine e i crawler)'), giorni: z.string().optional().describe('Periodo in giorni, default 28') },
    },
    ({ url, giorni: g }) =>
      text(`Misura il traffico che gli assistenti AI portano${url ? ` a ${url}` : ' al sito'}.

1. Con ga_ai_referrals (ultimi ${g ?? '28'} giorni, confronto con il periodo precedente) prendi le visite per assistente: sessioni, variazione, coinvolgimento, eventi chiave, ricavi, e la quota sul traffico totale.
2. Confronta la qualità con il resto del traffico: con ga_report (dimensione sessionDefaultChannelGroup, metriche sessions, engagementRate, sessionKeyEventRate) prendi i valori della ricerca organica e dici se chi arriva dalle AI è più o meno coinvolto e se converte di più o di meno.
3. Elenca le pagine di destinazione più visitate dalle AI: sono le pagine che gli assistenti citano. Per le prime 3 leggi con geo_page_metrics cosa le rende citabili (risposta in apertura, dati, fonti, struttura).
4. Se Cloudflare è configurato, con cf_ai_crawlers metti accanto i crawler degli stessi assistenti (GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot…): pagine molto lette dai crawler ma senza visite, o assistenti che passano ma non portano traffico.
5. Chiudi con una tabella per assistente (sessioni, variazione, coinvolgimento, conversioni, pagine principali) e 3 azioni per aumentare le citazioni, partendo dalle pagine che funzionano già.

Ricorda all'utente che il dato è una sottostima: le app degli assistenti spesso non passano il referrer e i clic dalle AI Overviews e da AI Mode di Google risultano come ricerca organica. Quei clic, con il CTR, Google li mostra solo nel report Generative AI dell'interfaccia di Search Console (Prestazioni → Risultati di ricerca → AI generativa), non nell'API: suggerisci all'utente di guardarli lì.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'brand-e-non-brand',
    {
      title: 'Quanto dipendo dal brand?',
      description: 'Divide clic e impressioni tra ricerche con il nome del brand e senza, con la classificazione di Google: quanto pesa ciascuna parte, come cambia nel tempo e dove far crescere il traffico non brand.',
      argsSchema: {
        sito,
        giorni: z.string().optional().describe('Periodo in giorni, default 90'),
        brand: z.string().optional().describe('Il nome del brand e le varianti, separati da virgola: servono solo se la proprietà non è idonea alla classificazione di Google'),
      },
    },
    ({ sito: s, giorni: g, brand }) =>
      text(`Analizza quanto il traffico da Google${s ? ` della proprietà ${s}` : ''} dipende dal brand.

1. Con gsc_performance (ultimi ${g ?? '90'} giorni, dimensions ["brandedClassification"]) prendi clic, impressioni, CTR e posizione delle ricerche BRANDED e NON_BRANDED, e calcola le quote.
2. Con gsc_compare_periods (dimensions ["brandedClassification"], compareTo "yearAgo") confronta con lo stesso periodo dell'anno prima: cresce la notorietà (brand) o il lavoro SEO (non brand)?
3. Con gsc_performance, filtro brandedClassification "equals" NON_BRANDED e dimensions ["query","page"], trova le query non brand e le pagine che le portano: quali pagine attirano chi non conosce ancora il marchio.
4. Tra le query non brand in posizione 4-20 con molte impressioni indica le 5 opportunità più grandi e cosa migliorare in ciascuna pagina.
5. Chiudi con una tabella (brand e non brand: clic, quota, variazione sull'anno) e tre azioni per far crescere il non brand.

Se gsc_performance non restituisce righe con brandedClassification, la proprietà non è idonea (Google la calcola solo per le proprietà con abbastanza ricerche, dal 21 febbraio 2026): ${brand ? `separa il brand con un filtro includingRegex sulle query con i nomi ${brand}` : "chiedi all'utente il nome del brand e le sue varianti e separa con un filtro includingRegex sulle query"}, e dillo nel report.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'ricerca-visiva',
    {
      title: 'Mi trovano con Google Lens?',
      description: 'Il traffico dalla ricerca visiva (Google Lens, Cerchia e cerca, immagini caricate) messo accanto a quello di Google Immagini, con le pagine che funzionano e cosa migliorare nelle immagini.',
      argsSchema: { sito, giorni: z.string().optional().describe('Periodo in giorni, default 90') },
    },
    ({ sito: s, giorni: g }) =>
      text(`Misura quanto${s ? ` la proprietà ${s}` : ' il sito'} viene trovato con la ricerca visiva.

1. Con gsc_performance (ultimi ${g ?? '90'} giorni, searchType "webMultimodal", dimensions ["page"]) prendi le pagine che ricevono traffico da Google Lens, Cerchia e cerca e immagini caricate; poi con dimensions ["query"] le ricerche che le portano.
2. Con gsc_performance (searchType "image", dimensions ["page"]) prendi il traffico da Google Immagini e confronta: quali pagine compaiono in una ricerca e non nell'altra, e quanto pesa la ricerca visiva sul totale (searchType "web").
3. Per le 3 pagine con più impressioni nella ricerca visiva, e per 2 pagine importanti che non ne ricevono, usa tech_page_audit sulle immagini (testo alternativo, dimensioni, formato, caricamento) e schema_validate sui dati strutturati (Product, Recipe o ImageObject con l'immagine).
4. Chiudi con le correzioni in ordine di impatto: immagini originali e nitide, testo alternativo descrittivo, dati strutturati con image, nome del file e testo intorno all'immagine.

Se non ci sono righe con searchType "webMultimodal", il sito non riceve ancora traffico dalla ricerca visiva o i dati non sono disponibili per la proprietà: dillo e concentra l'analisi su Google Immagini.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'ultime-ore',
    {
      title: 'Com’è andata nelle ultime ore?',
      description: 'I clic e le impressioni da Google ora per ora, confrontati con le stesse ore del giorno e della settimana prima: per controllare subito una pubblicazione, una migrazione, un calo improvviso o un picco.',
      argsSchema: {
        sito,
        pagina: z.string().optional().describe('Una pagina o una sezione da seguire, es. /blog/nuovo-articolo/'),
      },
    },
    ({ sito: s, pagina }) =>
      text(`Controlla l'andamento delle ultime ore${s ? ` della proprietà ${s}` : ''}${pagina ? `, per le pagine che contengono "${pagina}"` : ''}.

1. Con gsc_performance (dimensions ["hour"], dataState "hourly_all"${pagina ? `, filtro page contains "${pagina}"` : ''}) prendi clic e impressioni ora per ora degli ultimi giorni. Il campo incompleteData indica da quale ora i dati sono ancora parziali: dillo e non trattare quelle ore come un calo.
2. Confronta le ultime ore con le stesse ore del giorno prima e dello stesso giorno della settimana precedente (gli orari sono nel fuso di Los Angeles: convertili in ora italiana).
3. Se vedi un calo o un picco, cerca la causa: con gsc_performance (dimensions ["hour","page"] o ["hour","query"]) le pagine o le query che lo spiegano; se Analytics è configurato, ga_realtime per gli utenti in questo momento; se Cloudflare è configurato, cf_errors per errori 404 o 5xx recenti.
4. Chiudi in poche righe: com'è andata, se c'è qualcosa di anomalo e cosa controllare adesso.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'mercati-esteri',
    {
      title: 'Come vado all’estero?',
      description: 'Il traffico da Google in un gruppo di paesi (per esempio DACH o LATAM) a confronto con l’Italia: query, pagine, posizioni, andamento sull’anno e controllo degli hreflang.',
      argsSchema: {
        sito,
        paesi: z.string().describe('Codici paese ISO a 3 lettere separati da virgola, es. che,deu,aut'),
        giorni: z.string().optional().describe('Periodo in giorni, default 90'),
      },
    },
    ({ sito: s, paesi, giorni: g }) => {
      const list = paesi.split(',').map((p) => p.trim().toLowerCase()).filter(Boolean);
      return text(`Analizza come va${s ? ` la proprietà ${s}` : ' il sito'} nei paesi ${list.join(', ')}.

1. Con gsc_performance (ultimi ${g ?? '90'} giorni, countries ${JSON.stringify(list)}, dimensions ["country"]) prendi clic, impressioni, CTR e posizione di ciascun paese; poi gli stessi dati per l'Italia (filtro country equals "ita") come riferimento.
2. Con gsc_performance (countries ${JSON.stringify(list)}, dimensions ["query","page"]) trova le query e le pagine che portano traffico da questi paesi: sono pagine nella lingua giusta?
3. Con gsc_compare_periods (countries ${JSON.stringify(list)}, compareTo "yearAgo", dimensions ["country"]) misura l'andamento sull'anno.
4. Per le 3 pagine con più impressioni all'estero controlla con tech_page_audit gli hreflang (codici, x-default, link di ritorno): un errore lì manda gli utenti sulla versione sbagliata.
5. Chiudi con una tabella per paese (clic, posizione, variazione, lingua delle pagine che compaiono) e le azioni: contenuti da tradurre, hreflang da correggere, mercati su cui investire.

${NON_CONFIGURATA}

${REGOLE}`);
    },
  );

  server.registerPrompt(
    'pagina-non-indicizzata',
    {
      title: 'Perché questa pagina non è su Google?',
      description: 'Trova perché una pagina non compare su Google (e su Bing): stato di indicizzazione, canonical scelto, robots.txt e noindex, sitemap, link interni e risposta del server, con la causa più probabile e cosa fare.',
      argsSchema: { url: z.string().describe('La pagina che non compare, es. https://www.esempio.it/servizi/'), sito },
    },
    ({ url, sito: s }) =>
      text(`Scopri perché ${url} non compare su Google${s ? ` (proprietà ${s})` : ''}.

1. Con gsc_inspect_url leggi lo stato secondo Google: indicizzata o no e perché (copertura), ultima scansione, canonical dichiarato e canonical scelto da Google, blocco da robots.txt, eventuale noindex.
2. Con tech_page_audit controlla la pagina com'è oggi: catena di redirect e risposta finale, meta robots e X-Robots-Tag, canonical, title, contenuto (poche parole o pagina quasi vuota), hreflang.
3. Con gsc_list_sitemaps verifica che le sitemap siano lette senza errori, e con tech_site_check che la pagina sia nella sitemap e raggiungibile con link interni (una pagina orfana viene scoperta tardi o mai).
4. Se Bing è configurato, con bing_url_info confronta: Bing la conosce? Quando l'ha scansionata e con quale risposta? Se la vede Bing e non Google, il problema è più probabilmente di qualità o di duplicazione che tecnico.
5. Chiudi con la causa più probabile e la prova che la sostiene, poi i passi da fare in ordine (per esempio: togliere il noindex, correggere il canonical, aggiungere la pagina alla sitemap e linkarla da pagine forti, migliorare un contenuto troppo simile a un altro) e quando ricontrollare. Ricorda che la richiesta di indicizzazione si fa dall'interfaccia di Search Console: seomcp è in sola lettura.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'contenuti-da-aggiornare',
    {
      title: 'Contenuti da aggiornare',
      description: 'Trova le pagine che perdono traffico rispetto all’anno prima e sono invecchiate (date, dati, fonti), e propone cosa aggiornare pagina per pagina, a partire da quelle che valgono di più.',
      argsSchema: { sito, sezione: z.string().optional().describe('Limita a una sezione, es. /blog/') },
    },
    ({ sito: s, sezione }) =>
      text(`Trova i contenuti da aggiornare${s ? ` della proprietà ${s}` : ''}${sezione ? ` nella sezione ${sezione}` : ''}.

1. Con gsc_compare_periods (ultimi 90 giorni contro lo stesso periodo dell'anno prima, compareTo "yearAgo", dimensions ["page"]${sezione ? `, filtro page contains "${sezione}"` : ''}) prendi le pagine che hanno perso più clic. Escludi quelle che calano per stagionalità evidente o perché il tema non interessa più (impressioni crollate su tutto il sito per quelle query).
2. Per le 8 pagine che perdono di più, con geo_page_metrics leggi la freschezza (data di pubblicazione e di aggiornamento), i dati numerici e le fonti citate, l'autore.
3. Con gsc_performance (filtro sulla pagina, dimensions ["query"]) guarda le query principali di ciascuna: sono ancora quelle per cui la pagina è scritta? Ci sono domande nuove a cui non risponde?
4. Per le 3 pagine con più potenziale leggi il testo con geo_page_sections e indica cosa aggiornare: dati e anni superati, sezioni da aggiungere per le query nuove, fonti da rinnovare, risposta in apertura da riscrivere.
5. Chiudi con una tabella: pagina, clic persi sull'anno, ultima modifica, cosa aggiornare, priorità. Ricorda che un aggiornamento vero (contenuto nuovo e data aggiornata nei dati strutturati) vale più di una data cambiata senza modifiche.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'salute-su-bing',
    {
      title: 'Come mi vede Bing?',
      description: 'Scansione e indice secondo Bing, URL con problemi, stato delle pagine chiave e link in entrata: Bing alimenta anche Copilot e altri assistenti AI.',
      argsSchema: {
        sito: z.string().optional().describe('Sito come registrato in Bing Webmaster Tools, es. https://www.esempio.it/. Se omesso usa quello predefinito.'),
        pagine: z.string().optional().describe('Le pagine più importanti, separate da virgola'),
      },
    },
    ({ sito: s, pagine }) =>
      text(`Fai un controllo di salute del sito${s ? ` ${s}` : ''} su Bing.

1. Con bing_crawl (ultimi 30 giorni) leggi l'andamento: pagine scansionate e pagine nell'indice (crescono o calano?), risposte 4xx e 5xx, blocchi di robots.txt. Poi gli URL con problemi, a partire da quelli con più link interni, e in particolare gli ImportantUrlBlockedByRobotsTxt.
2. Con bing_url_info controlla le pagine chiave${pagine ? ` (${pagine})` : ' (la home e le 3-5 pagine più importanti: chiedile all\'utente se non le conosci)'}: Bing le conosce, quando le ha scansionate, con quale risposta?
3. Con bing_inbound_links guarda i link in entrata: pagine più linkate, domini di provenienza, testi dei link. È una fotografia attuale e l'API a volte restituisce elenchi vuoti: non leggerlo come "zero link".
4. Con bing_query_stats o bing_page_stats verifica se i problemi di scansione si vedono anche nel traffico.
5. Chiudi con una tabella dei problemi (cosa, quanti URL, impatto, correzione) e le azioni in ordine. Ricorda che Bing conta anche per le AI: Copilot e altri assistenti si appoggiano al suo indice.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'errori-da-sistemare',
    {
      title: 'Errori 404 e 5xx da sistemare',
      description: 'Gli errori che vedono i visitatori veri (Cloudflare), separati dai tentativi dei bot, con gli URL che avevano traffico da Google e i redirect 301 da creare.',
      argsSchema: {
        url: z.string().describe('Il sito, es. https://www.esempio.it'),
        giorni: z.string().optional().describe('Periodo in giorni, fino a 28, default 28'),
      },
    },
    ({ url, giorni: g }) =>
      text(`Trova e sistema gli errori di ${url}.

1. Con cf_errors (ultimi ${g ?? '28'} giorni) prendi le pagine che rispondono 404 o 5xx ai visitatori. Separa i tentativi dei bot e degli scanner (wp-login.php, .env, xmlrpc.php, percorsi casuali) dagli URL veri: solo questi vanno corretti.
2. Per gli URL 404 veri, con gsc_performance (dimensions ["page"]) controlla quali ricevevano clic o impressioni da Google: hanno la priorità, perché lì si perde traffico.
3. Per ciascuno trova la destinazione giusta: la pagina che ha preso il suo posto (stesso tema, URL simile) o la categoria che lo contiene. Verifica con tech_page_audit che la destinazione risponda 200, senza catene di redirect.
4. Per gli errori 5xx indica le pagine e quando succedono: sono un problema del server, da segnalare a chi lo gestisce.
5. Con tech_site_check controlla se ci sono link interni che puntano agli URL rotti: vanno corretti alla fonte.
6. Chiudi con l'elenco dei redirect 301 pronti da copiare (vecchio URL → nuovo URL), le correzioni dei link interni e gli errori 5xx da segnalare.

Se Cloudflare non è configurato, usa tech_site_check (pagina 404 e link interni rotti) e gsc_inspect_url sulle pagine sospette, e spiega che senza Cloudflare non si vedono gli errori dei visitatori veri.

${REGOLE}`),
  );

  server.registerPrompt(
    'visite-reali',
    {
      title: 'Quanto traffico non vede Analytics?',
      description: 'Mette a confronto giorno per giorno le visite viste da Cloudflare, che conta ogni richiesta, con le sessioni di Google Analytics, che non vede chi rifiuta i cookie o blocca gli script: quanto traffico manca e dove.',
      argsSchema: {
        url: z.string().describe('Il sito, es. https://www.esempio.it'),
        giorni: z.string().optional().describe('Periodo in giorni, fino a 28, default 28'),
      },
    },
    ({ url, giorni: g }) =>
      text(`Stima quanto traffico di ${url} non arriva in Google Analytics.

1. Con cf_traffic (ultimi ${g ?? '28'} giorni) prendi visite e pagine viste giorno per giorno secondo Cloudflare. Ricorda che comprendono anche i bot che Cloudflare non riconosce: sono una stima per eccesso delle persone.
2. Con ga_report (stesso periodo, dimensions ["date"], metrics ["sessions","screenPageViews"]) prendi sessioni e pagine viste di Analytics. Le date di Cloudflare sono in UTC, quelle di Analytics nel fuso della proprietà: confronta per giorno sapendo che i bordi possono spostarsi di qualche ora.
3. Calcola il rapporto tra visite di Cloudflare e sessioni di Analytics, giorno per giorno e sul totale, e confronta le pagine viste. Un rapporto stabile indica la quota di chi rifiuta i cookie o blocca gli script; un salto improvviso indica un problema: tag di Analytics tolto da alcune pagine, banner dei cookie cambiato, ondata di bot.
4. Con cf_ai_crawlers, se serve, togli dal confronto i crawler AI riconosciuti, che Cloudflare conta e Analytics no.
5. Chiudi con quanta parte del traffico reale Analytics non vede (come intervallo, non come numero preciso), i giorni anomali e cosa controllare: banner dei cookie, modalità di consenso, tag mancanti.

Se Cloudflare o Analytics non sono configurati il confronto non è possibile: chiama seomcp_status, dillo in una riga e indica cosa serve per attivarlo.

${REGOLE}`),
  );

  server.registerPrompt(
    'link-in-entrata',
    {
      title: 'Chi mi linka?',
      description: 'I link in entrata secondo Bing (pagine più linkate, domini di provenienza, testi dei link) messi accanto al traffico da Google: pagine forti da valorizzare, testi dei link troppo uniformi, pagine importanti senza link.',
      argsSchema: {
        sito: z.string().optional().describe('Sito come registrato in Bing Webmaster Tools. Se omesso usa quello predefinito.'),
        dettaglio: z.string().optional().describe('Per quante delle pagine più linkate leggere domini e testi dei link, default 10'),
      },
    },
    ({ sito: s, dettaglio }) =>
      text(`Analizza i link in entrata${s ? ` di ${s}` : ' del sito'}.

1. Con bing_inbound_links (detailPages ${dettaglio ?? '10'}) prendi le pagine più linkate, i domini di provenienza e i testi dei link. È una fotografia attuale dell'indice di Bing, senza storico: se l'elenco è vuoto non vuol dire che il sito non abbia link.
2. Leggi la distribuzione: quanta parte dei link va alla home e quanta alle pagine interne, quali domini linkano di più, se i testi dei link sono vari (nome del brand, argomento, URL) o troppo uniformi e commerciali.
3. Con gsc_performance (dimensions ["page"], ultimi 90 giorni) metti accanto il traffico da Google: pagine molto linkate ma con pochi clic (forza da sfruttare con link interni verso le pagine importanti e con contenuti più completi) e pagine che portano traffico ma non hanno link (da promuovere).
4. Con bing_page_stats, se utile, verifica se le pagine più linkate rendono anche su Bing.
5. Chiudi con tre elenchi: pagine forti da usare per i link interni, pagine importanti da promuovere, e i domini con cui vale la pena coltivare la relazione. Non proporre acquisto di link o scambi: vanno contro le linee guida dei motori di ricerca.

${NON_CONFIGURATA}

${REGOLE}`),
  );

  server.registerPrompt(
    'schede-prodotto',
    {
      title: 'Schede prodotto',
      description: 'Per gli e-commerce: dati strutturati Product idonei ai risultati con prezzo e disponibilità, immagini, velocità reale, e i ricavi organici delle schede, per capire quali sistemare per prime.',
      argsSchema: {
        url: z.string().describe('Una scheda prodotto rappresentativa, es. https://www.esempio.it/prodotto/scarpa-x/'),
        altre: z.string().optional().describe('Altre schede da controllare, separate da virgola'),
      },
    },
    ({ url, altre }) => {
      const list = [url, ...(altre ? altre.split(',').map((u) => u.trim()).filter(Boolean) : [])].slice(0, 5);
      return text(`Controlla le schede prodotto: ${list.join(', ')}.

1. Con schema_validate su ogni scheda: Product con name, image, offers (price, priceCurrency, availability), e se ci sono recensioni aggregateRating e review coerenti con la pagina. Indica quali risultati avanzati sono possibili (prezzo e disponibilità nei risultati, schede commerciante) e cosa manca per ottenerli.
2. Con tech_page_audit: title e description con il nome del prodotto, un solo H1, immagini con testo alternativo e dimensioni dichiarate, canonical corretto (attenzione alle varianti di colore e taglia e ai parametri nell'URL), indicizzabilità.
3. Con crux_query sull'origine del sito (e sulla scheda se ha abbastanza traffico) i Core Web Vitals reali su mobile: sulle schede l'LCP è quasi sempre l'immagine principale.
4. Se Analytics è configurato, con ga_organic_landing_pages trova le schede che portano più ricavi e sessioni dalla ricerca organica: le correzioni vanno fatte prima su quelle, e sul modello di pagina se il problema è comune.
5. Chiudi con una tabella per scheda (dati strutturati, immagini, velocità, ricavi organici) e le correzioni in ordine di impatto, con il JSON-LD Product corretto pronto da incollare.

${NON_CONFIGURATA}

${REGOLE}`);
    },
  );
}
