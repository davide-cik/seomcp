/** Tipi condivisi, indipendenti dalla fonte dati. */

export type GscDimension = 'query' | 'page' | 'country' | 'device' | 'date' | 'searchAppearance' | 'brandedClassification' | 'hour';

/** webMultimodal: Google Lens, Cerchia e cerca su Android e immagini caricate in Google Search. */
export type GscSearchType = 'web' | 'webMultimodal' | 'image' | 'video' | 'news' | 'discover' | 'googleNews';

export interface GscFilter {
  /** brandedClassification accetta solo `equals` con BRANDED o NON_BRANDED. */
  dimension: 'query' | 'page' | 'country' | 'device' | 'searchAppearance' | 'brandedClassification';
  operator: 'equals' | 'notEquals' | 'contains' | 'notContains' | 'includingRegex' | 'excludingRegex';
  expression: string;
}

/** Più valori esatti per la stessa dimensione in un filtro solo (es. più paesi). */
export interface GscFilterList {
  dimension: 'country' | 'device';
  expressions: string[];
}

/** final: solo dati consolidati (default); all: anche i dati recenti; hourly_all: dati orari, anche parziali. */
export type GscDataState = 'final' | 'all' | 'hourly_all';

export interface GscQueryMetadata {
  /** Dal giorno indicato (fuso America/Los_Angeles) i dati sono ancora parziali. */
  firstIncompleteDate?: string;
  /** Dall'ora indicata i dati sono ancora parziali. */
  firstIncompleteHour?: string;
}

export interface GscQueryParams {
  siteUrl: string;
  startDate: string;
  endDate: string;
  dimensions?: GscDimension[];
  filters?: GscFilter[];
  filterLists?: GscFilterList[];
  dataState?: GscDataState;
  searchType?: GscSearchType;
  /** Max 25.000 per richiesta (limite dell'API). */
  rowLimit?: number;
  startRow?: number;
}

/** Una riga di performance: `keys` contiene i valori delle dimensioni richieste. */
export interface PerformanceRow {
  keys: Record<string, string>;
  clicks: number;
  impressions: number;
  /** 0-1 */
  ctr: number;
  position: number;
}

export interface GscSite {
  siteUrl: string;
  permissionLevel: string;
}

export interface GscSitemap {
  path: string;
  lastSubmitted?: string;
  lastDownloaded?: string;
  isPending: boolean;
  isSitemapsIndex: boolean;
  warnings: number;
  errors: number;
  contents: { type: string; submitted: number }[];
}

export interface UrlInspection {
  url: string;
  verdict?: string;
  coverageState?: string;
  indexingState?: string;
  robotsTxtState?: string;
  pageFetchState?: string;
  lastCrawlTime?: string;
  crawledAs?: string;
  googleCanonical?: string;
  userCanonical?: string;
  sitemaps: string[];
  referringUrls: string[];
  mobileUsabilityVerdict?: string;
  richResults: { type: string; verdict?: string; issues: string[] }[];
  inspectionResultLink?: string;
}

export interface BingSite {
  url: string;
  isVerified: boolean;
}

/** Statistiche Bing per query o per pagina, per data. */
export interface BingStatsRow {
  /** Query oppure URL della pagina, in base al metodo. */
  key: string;
  date: string;
  impressions: number;
  clicks: number;
  avgImpressionPosition: number;
  avgClickPosition: number;
}

export interface BingKeywordStatsRow {
  query: string;
  date: string;
  impressions: number;
  broadImpressions: number;
}

export interface GaProperty {
  /** Formato "properties/123456789". */
  property: string;
  displayName: string;
  account: string;
  accountName: string;
}

export type GaMatchType = 'EXACT' | 'CONTAINS' | 'BEGINS_WITH' | 'ENDS_WITH' | 'FULL_REGEXP' | 'PARTIAL_REGEXP';

export interface GaFilter {
  /** Nome della dimensione, es. "sessionDefaultChannelGroup" o "landingPage". */
  field: string;
  matchType?: GaMatchType;
  value: string;
  /** true per escludere le righe che corrispondono. */
  exclude?: boolean;
}

export interface GaReportParams {
  property: string;
  startDate: string;
  endDate: string;
  dimensions?: string[];
  metrics: string[];
  filters?: GaFilter[];
  /** Metrica (o dimensione) per l'ordinamento, decrescente. Default: la prima metrica. */
  orderBy?: string;
  limit?: number;
  offset?: number;
}

/** Una riga di report GA4: dimensioni come testo, metriche come numeri. */
export interface GaRow {
  dimensions: Record<string, string>;
  metrics: Record<string, number>;
}

export interface GaReport {
  rows: GaRow[];
  /** Righe totali disponibili (oltre il limite richiesto). */
  rowCount: number;
  /** Avvisi di Analytics sulla completezza dei dati: presente solo se c'è qualcosa da segnalare. */
  dataQuality?: GaDataQuality;
}

export interface GaDataQuality {
  /** Dati troncati (dataTruncationReasons, da settembre 2026): tipo, spiegazione e date coinvolte. */
  truncated?: Array<{ type: string; message: string; before?: string; ranges?: Array<{ startDate: string; endDate: string }> }>;
  /** Alcune combinazioni sono finite nella riga "(other)": report ad alta cardinalità. */
  otherRow?: boolean;
  /** Il report è vuoto per questo motivo. */
  emptyReason?: string;
  /** Dati campionati. */
  sampled?: boolean;
}
