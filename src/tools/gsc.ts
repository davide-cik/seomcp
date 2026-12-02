import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { aggregateQuestions, questionRegex } from '../core/aeo.js';
import { comparePeriods, strikingDistance } from '../core/analysis.js';
import { addDays, previousPeriod } from '../core/dates.js';
import { SeoMcpError } from '../core/errors.js';
import { GSC_MAX_ROWS } from '../core/gsc.js';
import type { GscFilter, GscFilterList } from '../core/types.js';
import { dateRangeShape, isoDate, resolveRange, resolveSite, run, type ToolContext } from './shared.js';

const siteUrl = z
  .string()
  .optional()
  .describe('Proprietà Search Console, es. "sc-domain:esempio.it" o "https://www.esempio.it/". Se omessa usa quella predefinita.');

const dimension = z.enum(['query', 'page', 'country', 'device', 'date', 'hour', 'searchAppearance', 'brandedClassification']);

const filters = z
  .array(
    z.object({
      dimension: z.enum(['query', 'page', 'country', 'device', 'searchAppearance', 'brandedClassification']),
      operator: z.enum(['equals', 'notEquals', 'contains', 'notContains', 'includingRegex', 'excludingRegex']),
      expression: z.string().min(1),
    }),
  )
  .optional()
  .describe('Filtri in AND. Paesi in ISO 3166-1 alpha-3 minuscolo (es. "ita"), device: DESKTOP/MOBILE/TABLET. brandedClassification: solo "equals" con BRANDED o NON_BRANDED, non insieme a un filtro sulle query.');

const searchType = z
  .enum(['web', 'webMultimodal', 'image', 'video', 'news', 'discover', 'googleNews'])
  .default('web')
  .describe('web: ricerca testuale; webMultimodal: Google Lens, Cerchia e cerca e immagini caricate in Search; poi immagini, video, news, Discover, Google News.');

/** Più paesi o dispositivi in una sola richiesta (filterLists dell'API). */
const multiShape = {
  countries: z.array(z.string().regex(/^[a-z]{3}$/, 'Codice paese ISO 3166-1 alpha-3 minuscolo, es. "ita"')).max(50).optional()
    .describe('Più paesi insieme, es. ["ita","che","deu"]: le righe di uno qualsiasi di questi. Non insieme a un filtro su country.'),
  devices: z.array(z.enum(['DESKTOP', 'MOBILE', 'TABLET'])).max(3).optional()
    .describe('Più dispositivi insieme, es. ["MOBILE","TABLET"]. Non insieme a un filtro su device.'),
  dataState: z.enum(['final', 'all', 'hourly_all']).optional()
    .describe('final (default): solo dati consolidati; all: anche gli ultimi giorni ancora parziali; hourly_all: dati orari, usato da solo raggruppando per "hour".'),
};

function filterListsOf(args: { countries?: string[]; devices?: string[] }): GscFilterList[] | undefined {
  const lists: GscFilterList[] = [];
  if (args.countries?.length) lists.push({ dimension: 'country', expressions: args.countries });
  if (args.devices?.length) lists.push({ dimension: 'device', expressions: args.devices });
  return lists.length ? lists : undefined;
}

/** Raggruppando per ora, senza date esplicite: gli ultimi giorni fino a oggi (i dati orari sono solo recenti). */
function rangeFor(args: { startDate?: string; endDate?: string; days: number; dimensions?: string[] }) {
  if (!args.startDate && !args.endDate && args.dimensions?.includes('hour')) return resolveRange({ ...args, days: Math.min(args.days, 3) }, 0);
  return resolveRange(args);
}

const BRANDED_NOTE = 'brandedClassification ha dati dal 21 febbraio 2026 e solo per le proprietà di primo livello con abbastanza query e impressioni: se non ci sono righe, la proprietà non è idonea.';

export function registerGscTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    'gsc_list_sites',
    {
      title: 'Search Console: proprietà',
      description: 'Elenca le proprietà Search Console accessibili con le credenziali configurate.',
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    () => run(() => ctx.gsc().listSites()),
  );

  server.registerTool(
    'gsc_performance',
    {
      title: 'Search Console: performance',
      description:
        'Clic, impressioni, CTR (0-1) e posizione media da Google Search Console, raggruppati per le dimensioni scelte. I dati consolidati hanno circa 2-3 giorni di ritardo (dataState "all" include anche quelli recenti, "hour" + "hourly_all" le ultime ore). Dimensione brandedClassification: ricerche con il brand (BRANDED) e senza (NON_BRANDED) secondo la classificazione di Google. searchType webMultimodal: Google Lens e Cerchia e cerca. countries/devices: più paesi o dispositivi in una richiesta. I clic dalle AI Overviews e da AI Mode non sono separabili: Google li mostra solo nel report Generative AI dell\'interfaccia, non nell\'API.',
      inputSchema: {
        siteUrl,
        ...dateRangeShape,
        dimensions: z.array(dimension).default(['query']),
        filters,
        ...multiShape,
        searchType,
        rowLimit: z.number().int().min(1).max(GSC_MAX_ROWS).default(100),
        fetchAll: z.boolean().default(false)
          .describe('true: tutte le righe oltre il limite di 25.000 per richiesta, con più richieste, fino a maxRows. Molte righe occupano molto spazio: usalo per esportazioni e analisi complete, non per una panoramica.'),
        maxRows: z.number().int().min(1).max(1_000_000).default(100_000).describe('Tetto di righe con fetchAll (default 100.000), per non esaurire la quota.'),
      },
      annotations: { readOnlyHint: true },
    },
    (args) =>
      run(async () => {
        const site = resolveSite(args.siteUrl, ctx.defaults.gscSite, 'gsc');
        const range = rangeFor(args);
        const gsc = ctx.gsc();
        const request = {
          siteUrl: site,
          ...range,
          dimensions: args.dimensions,
          filters: args.filters as GscFilter[] | undefined,
          filterLists: filterListsOf(args),
          dataState: args.dataState,
          searchType: args.searchType,
          rowLimit: args.rowLimit,
        };
        const all = args.fetchAll ? await gsc.queryAll(request, args.maxRows) : null;
        const { rows, metadata } = all ?? (await gsc.queryWithMetadata(request));
        const usesBranded = args.dimensions.includes('brandedClassification') || args.filters?.some((f) => f.dimension === 'brandedClassification');
        return {
          siteUrl: site,
          ...range,
          dimensions: args.dimensions,
          searchType: args.searchType,
          rowCount: rows.length,
          ...(all ? { requests: all.requests, truncated: all.truncated } : {}),
          rows,
          ...(Object.keys(metadata).length ? { incompleteData: metadata } : {}),
          ...(usesBranded ? { note: BRANDED_NOTE } : {}),
        };
      }),
  );

  server.registerTool(
    'gsc_compare_periods',
    {
      title: 'Search Console: confronto tra periodi',
      description:
        'Confronta due periodi e restituisce le righe con i cali e le crescite di clic più forti, più i totali. Con dimensions ["brandedClassification"] confronta il traffico di brand e non brand. Di default confronta con il periodo precedente di pari durata; con compareTo="yearAgo" confronta con 52 settimane prima (stessi giorni della settimana).',
      inputSchema: {
        siteUrl,
        ...dateRangeShape,
        compareTo: z.enum(['previous', 'yearAgo', 'custom']).default('previous'),
        compareStartDate: isoDate.optional().describe('Solo con compareTo="custom".'),
        compareEndDate: isoDate.optional().describe('Solo con compareTo="custom".'),
        dimensions: z.array(dimension.exclude(['hour'])).default(['query']),
        filters,
        countries: multiShape.countries,
        devices: multiShape.devices,
        searchType,
        limit: z.number().int().min(1).max(500).default(25).describe('Righe restituite per i cali e per le crescite.'),
      },
      annotations: { readOnlyHint: true },
    },
    (args) =>
      run(async () => {
        const site = resolveSite(args.siteUrl, ctx.defaults.gscSite, 'gsc');
        const current = resolveRange(args);
        let previous: { startDate: string; endDate: string };
        if (args.compareTo === 'custom') {
          if (!args.compareStartDate || !args.compareEndDate) {
            throw new SeoMcpError('INVALID_INPUT', 'Con compareTo="custom" servono compareStartDate e compareEndDate.');
          }
          previous = { startDate: args.compareStartDate, endDate: args.compareEndDate };
        } else if (args.compareTo === 'yearAgo') {
          previous = { startDate: addDays(current.startDate, -364), endDate: addDays(current.endDate, -364) };
        } else {
          previous = previousPeriod(current.startDate, current.endDate);
        }

        const base = { siteUrl: site, filters: args.filters as GscFilter[] | undefined, filterLists: filterListsOf(args), searchType: args.searchType };
        const gsc = ctx.gsc();
        const [curRows, prevRows, curTot, prevTot] = await Promise.all([
          gsc.query({ ...base, ...current, dimensions: args.dimensions, rowLimit: GSC_MAX_ROWS }),
          gsc.query({ ...base, ...previous, dimensions: args.dimensions, rowLimit: GSC_MAX_ROWS }),
          gsc.query({ ...base, ...current, rowLimit: 1 }),
          gsc.query({ ...base, ...previous, rowLimit: 1 }),
        ]);

        const rows = comparePeriods(curRows, prevRows);
        return {
          siteUrl: site,
          current: { ...current, totals: curTot[0] ?? null },
          previous: { ...previous, totals: prevTot[0] ?? null },
          dimensions: args.dimensions,
          losers: rows.filter((r) => r.delta.clicks < 0).slice(0, args.limit),
          gainers: rows.filter((r) => r.delta.clicks > 0).reverse().slice(0, args.limit),
          comparedRows: rows.length,
        };
      }),
  );

  server.registerTool(
    'gsc_striking_distance',
    {
      title: 'Search Console: query a distanza di tiro',
      description:
        'Query con pagina già visibile ma non in cima (default posizione 4-20), ordinate per impressioni: le opportunità più rapide da ottimizzare.',
      inputSchema: {
        siteUrl,
        ...dateRangeShape,
        minPosition: z.number().min(1).default(4),
        maxPosition: z.number().min(1).default(20),
        minImpressions: z.number().int().min(0).default(10),
        pageContains: z.string().optional().describe('Limita alle pagine il cui URL contiene questo testo, es. "/blog/".'),
        limit: z.number().int().min(1).max(1000).default(50),
      },
      annotations: { readOnlyHint: true },
    },
    (args) =>
      run(async () => {
        const site = resolveSite(args.siteUrl, ctx.defaults.gscSite, 'gsc');
        const range = resolveRange(args);
        const rows = await ctx.gsc().query({
          siteUrl: site,
          ...range,
          dimensions: ['query', 'page'],
          filters: args.pageContains ? [{ dimension: 'page', operator: 'contains', expression: args.pageContains }] : undefined,
          rowLimit: GSC_MAX_ROWS,
        });
        const hits = strikingDistance(rows, args);
        return { siteUrl: site, ...range, total: hits.length, rows: hits.slice(0, args.limit) };
      }),
  );

  server.registerTool(
    'gsc_question_queries',
    {
      title: 'Search Console: le domande degli utenti',
      description:
        "Le query a domanda che portano impressioni al sito (come, cosa, perché, quanto, quale, differenza, dove, quando, chi, si può…, anche in inglese), selezionate con un filtro regex di Search Console: per ognuna tipo di domanda, pagina principale, impressioni, clic, CTR, posizione e quante altre pagine competono; raggruppate per tipo (con la forma di risposta che di solito viene estratta meglio) e per pagina. È il punto di partenza dell'AEO: poi aeo_answer_check verifica se la pagina risponde bene.",
      inputSchema: {
        siteUrl,
        ...dateRangeShape,
        days: z.number().int().min(1).max(480).default(90).describe('Giorni da analizzare se startDate/endDate non sono indicati.'),
        pageContains: z.string().optional().describe('Limita alle pagine il cui URL contiene questo testo, es. "/blog/".'),
        minImpressions: z.number().int().min(0).default(10),
        limit: z.number().int().min(1).max(2000).default(200).describe('Domande restituite, ordinate per impressioni.'),
      },
      annotations: { readOnlyHint: true },
    },
    (args) =>
      run(async () => {
        const site = resolveSite(args.siteUrl, ctx.defaults.gscSite, 'gsc');
        const range = resolveRange(args);
        const rows = await ctx.gsc().query({
          siteUrl: site,
          ...range,
          dimensions: ['query', 'page'],
          filters: [
            { dimension: 'query', operator: 'includingRegex', expression: questionRegex() },
            ...(args.pageContains ? [{ dimension: 'page', operator: 'contains', expression: args.pageContains } as GscFilter] : []),
          ] as GscFilter[],
          rowLimit: GSC_MAX_ROWS,
        });
        const { questions, byType, pages } = aggregateQuestions(rows, args.minImpressions);
        return {
          siteUrl: site,
          ...range,
          totalQuestions: questions.length,
          impressions: questions.reduce((n, q) => n + q.impressions, 0),
          clicks: questions.reduce((n, q) => n + q.clicks, 0),
          byType,
          pages: pages.slice(0, 30),
          questions: questions.slice(0, args.limit),
          note: 'Search Console nasconde le query molto rare per privacy: le domande reali sono di più. Le domande con altre pagine in concorrenza (otherPages > 0) possono indicare cannibalizzazione.',
        };
      }),
  );

  server.registerTool(
    'gsc_inspect_url',
    {
      title: 'Search Console: ispezione URL',
      description:
        "Stato di indicizzazione di un URL secondo Google: copertura, ultima scansione, canonical scelto da Google, robots.txt, risultati avanzati. Quota Google: circa 2.000 ispezioni al giorno per proprietà.",
      inputSchema: {
        url: z.string().url().describe("URL completo da ispezionare, appartenente alla proprietà."),
        siteUrl,
        languageCode: z.string().default('it-IT').describe('Lingua dei messaggi restituiti da Google.'),
      },
      annotations: { readOnlyHint: true },
    },
    (args) =>
      run(() => ctx.gsc().inspectUrl(resolveSite(args.siteUrl, ctx.defaults.gscSite, 'gsc'), args.url, args.languageCode)),
  );

  server.registerTool(
    'gsc_list_sitemaps',
    {
      title: 'Search Console: sitemap',
      description: 'Sitemap inviate alla proprietà, con data di ultimo download, errori, avvisi e URL inviati.',
      inputSchema: { siteUrl },
      annotations: { readOnlyHint: true },
    },
    (args) => run(() => ctx.gsc().listSitemaps(resolveSite(args.siteUrl, ctx.defaults.gscSite, 'gsc'))),
  );
}
