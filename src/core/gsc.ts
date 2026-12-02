import { searchconsole, type searchconsole_v1 } from '@googleapis/searchconsole';
import { isIsoDate } from './dates.js';
import { SeoMcpError } from './errors.js';
import { googleError } from './google-errors.js';
import type { GscQueryMetadata, GscQueryParams, GscSite, GscSitemap, PerformanceRow, UrlInspection } from './types.js';

/** Scope minimo: sola lettura. Il server non può modificare nulla in Search Console. */
export const GSC_SCOPES = ['https://www.googleapis.com/auth/webmasters.readonly'];

export const GSC_MAX_ROWS = 25_000;

export type GscAuth = searchconsole_v1.Options['auth'];

/**
 * Client per la Google Search Console API.
 *
 * Accetta qualsiasi autenticazione supportata da googleapis: GoogleAuth con
 * service account, oppure un OAuth2Client con il refresh token dell'utente.
 * Non legge file né variabili d'ambiente, quindi si può usare anche da
 * un'applicazione multi-utente.
 */
export class GscClient {
  private readonly api: searchconsole_v1.Searchconsole;

  constructor(auth: GscAuth, api?: searchconsole_v1.Searchconsole) {
    this.api = api ?? searchconsole({ version: 'v1', auth });
  }

  async listSites(): Promise<GscSite[]> {
    const res = await this.call(() => this.api.sites.list());
    return (res.data.siteEntry ?? []).map((s) => ({
      siteUrl: s.siteUrl ?? '',
      permissionLevel: s.permissionLevel ?? '',
    }));
  }

  async query(params: GscQueryParams): Promise<PerformanceRow[]> {
    return (await this.queryWithMetadata(params)).rows;
  }

  /**
   * Tutte le righe oltre il limite di 25.000 per richiesta: ripete la query aumentando startRow
   * finché arrivano righe, fino a maxRows (default 100.000, per non esaurire la quota).
   */
  async queryAll(params: GscQueryParams, maxRows = 100_000): Promise<{ rows: PerformanceRow[]; metadata: GscQueryMetadata; truncated: boolean; requests: number }> {
    const rows: PerformanceRow[] = [];
    let metadata: GscQueryMetadata = {};
    let requests = 0;
    let startRow = params.startRow ?? 0;
    for (;;) {
      const pageSize = Math.min(GSC_MAX_ROWS, maxRows - rows.length);
      if (pageSize <= 0) return { rows, metadata, truncated: true, requests };
      const page = await this.queryWithMetadata({ ...params, startRow, rowLimit: pageSize });
      requests++;
      if (requests === 1) metadata = page.metadata;
      rows.push(...page.rows);
      if (page.rows.length < pageSize) return { rows, metadata, truncated: false, requests };
      startRow += page.rows.length;
    }
  }

  /** Come query(), più i metadati sui dati ancora parziali (con dataState "all" o "hourly_all"). */
  async queryWithMetadata(params: GscQueryParams): Promise<{ rows: PerformanceRow[]; metadata: GscQueryMetadata }> {
    if (!isIsoDate(params.startDate) || !isIsoDate(params.endDate)) {
      throw new SeoMcpError('INVALID_INPUT', 'Le date devono essere nel formato YYYY-MM-DD.');
    }
    validateQuery(params);
    const dimensions = params.dimensions ?? [];
    // Senza dataState esplicito, il raggruppamento per ora richiede i dati orari.
    const dataState = params.dataState ?? (dimensions.includes('hour') ? 'hourly_all' : undefined);
    const group = params.filters?.length || params.filterLists?.length
      ? [{ groupType: 'and', filters: params.filters?.length ? params.filters : undefined, filterLists: params.filterLists?.length ? params.filterLists : undefined }]
      : undefined;
    // filterLists, brandedClassification e webMultimodal non sono ancora nei tipi della libreria
    // (@googleapis/searchconsole 11.0.1), ma l'API li accetta: il corpo passa così com'è.
    const requestBody = {
      startDate: params.startDate,
      endDate: params.endDate,
      dimensions,
      type: params.searchType ?? 'web',
      dataState,
      rowLimit: Math.min(params.rowLimit ?? 1000, GSC_MAX_ROWS),
      startRow: params.startRow ?? 0,
      dimensionFilterGroups: group,
    } as searchconsole_v1.Schema$SearchAnalyticsQueryRequest;
    const res = await this.call(
      () => this.api.searchanalytics.query({ siteUrl: params.siteUrl, requestBody }),
      params.siteUrl,
    );
    const meta = (res.data as { metadata?: { first_incomplete_date?: string; first_incomplete_hour?: string } }).metadata;
    return {
      rows: (res.data.rows ?? []).map((row) => ({
        keys: Object.fromEntries(dimensions.map((d, i) => [d, row.keys?.[i] ?? ''])),
        clicks: row.clicks ?? 0,
        impressions: row.impressions ?? 0,
        ctr: row.ctr ?? 0,
        position: row.position ?? 0,
      })),
      metadata: {
        ...(meta?.first_incomplete_date ? { firstIncompleteDate: meta.first_incomplete_date } : {}),
        ...(meta?.first_incomplete_hour ? { firstIncompleteHour: meta.first_incomplete_hour } : {}),
      },
    };
  }

  async inspectUrl(siteUrl: string, inspectionUrl: string, languageCode = 'it-IT'): Promise<UrlInspection> {
    const res = await this.call(
      () => this.api.urlInspection.index.inspect({ requestBody: { siteUrl, inspectionUrl, languageCode } }),
      siteUrl,
    );
    const r = res.data.inspectionResult ?? {};
    const idx = r.indexStatusResult ?? {};
    return {
      url: inspectionUrl,
      verdict: idx.verdict ?? undefined,
      coverageState: idx.coverageState ?? undefined,
      indexingState: idx.indexingState ?? undefined,
      robotsTxtState: idx.robotsTxtState ?? undefined,
      pageFetchState: idx.pageFetchState ?? undefined,
      lastCrawlTime: idx.lastCrawlTime ?? undefined,
      crawledAs: idx.crawledAs ?? undefined,
      googleCanonical: idx.googleCanonical ?? undefined,
      userCanonical: idx.userCanonical ?? undefined,
      sitemaps: idx.sitemap ?? [],
      referringUrls: idx.referringUrls ?? [],
      mobileUsabilityVerdict: r.mobileUsabilityResult?.verdict ?? undefined,
      richResults: (r.richResultsResult?.detectedItems ?? []).map((item) => ({
        type: item.richResultType ?? '',
        verdict: r.richResultsResult?.verdict ?? undefined,
        issues: (item.items ?? []).flatMap((i) => (i.issues ?? []).map((iss) => iss.issueMessage ?? '')),
      })),
      inspectionResultLink: r.inspectionResultLink ?? undefined,
    };
  }

  async listSitemaps(siteUrl: string): Promise<GscSitemap[]> {
    const res = await this.call(() => this.api.sitemaps.list({ siteUrl }), siteUrl);
    return (res.data.sitemap ?? []).map((s) => ({
      path: s.path ?? '',
      lastSubmitted: s.lastSubmitted ?? undefined,
      lastDownloaded: s.lastDownloaded ?? undefined,
      isPending: s.isPending ?? false,
      isSitemapsIndex: s.isSitemapsIndex ?? false,
      warnings: Number(s.warnings ?? 0),
      errors: Number(s.errors ?? 0),
      contents: (s.contents ?? []).map((c) => ({ type: c.type ?? '', submitted: Number(c.submitted ?? 0) })),
    }));
  }

  /** Traduce gli errori di Google in messaggi con un suggerimento pratico. */
  private async call<T>(fn: () => Promise<T>, siteUrl?: string): Promise<T> {
    try {
      return await fn();
    } catch (err) {
      throw toSeoMcpError(err, siteUrl);
    }
  }
}

function toSeoMcpError(err: unknown, siteUrl?: string): SeoMcpError {
  const site = siteUrl ? ` "${siteUrl}"` : '';
  return googleError(err, {
    apiName: 'Google Search Console API',
    permissionMessage: `Nessun accesso alla proprietà${site} in Search Console.`,
    permissionHint:
      "Aggiungi l'email del service account (o del tuo account) come utente della proprietà in Search Console → Impostazioni → Utenti e autorizzazioni. Controlla anche il formato: \"sc-domain:esempio.it\" per le proprietà di dominio, \"https://www.esempio.it/\" per quelle con prefisso URL.",
  });
}

/** Vincoli dell'API che conviene spiegare prima di chiamarla, invece di restituire un errore generico. */
export function validateQuery(params: GscQueryParams): void {
  const branded = params.filters?.filter((f) => f.dimension === 'brandedClassification') ?? [];
  for (const f of branded) {
    if (f.operator !== 'equals' || !['BRANDED', 'NON_BRANDED'].includes(f.expression)) {
      throw new SeoMcpError('INVALID_INPUT', 'Il filtro brandedClassification accetta solo operator "equals" con expression "BRANDED" o "NON_BRANDED".');
    }
  }
  const usesBranded = branded.length > 0 || (params.dimensions ?? []).includes('brandedClassification');
  if (usesBranded && params.filters?.some((f) => f.dimension === 'query')) {
    throw new SeoMcpError(
      'INVALID_INPUT',
      'Search Console non permette di usare brandedClassification insieme a un filtro sulle query.',
      'Togli il filtro sulle query, oppure raggruppa per query senza brandedClassification e separa il brand con un filtro includingRegex sul nome.',
    );
  }
  for (const list of params.filterLists ?? []) {
    if (!list.expressions.length) throw new SeoMcpError('INVALID_INPUT', `filterLists per ${list.dimension} non ha valori.`);
    if (params.filters?.some((f) => f.dimension === list.dimension)) {
      throw new SeoMcpError('INVALID_INPUT', `Non si può filtrare ${list.dimension} sia con filters sia con un elenco di valori nella stessa richiesta.`);
    }
  }
}
