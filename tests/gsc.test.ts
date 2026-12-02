import { describe, expect, it } from 'vitest';
import type { searchconsole_v1 } from '@googleapis/searchconsole';
import { GscClient, validateQuery } from '../src/core/gsc.js';
import { SeoMcpError } from '../src/core/errors.js';

function fakeApi(data: Record<string, unknown> = { rows: [] }) {
  const calls: Array<{ siteUrl: string; requestBody: Record<string, unknown> }> = [];
  const api = { searchanalytics: { query: async (p: { siteUrl: string; requestBody: Record<string, unknown> }) => { calls.push(p); return { data }; } } };
  return { client: new GscClient(undefined, api as unknown as searchconsole_v1.Searchconsole), calls };
}

const base = { siteUrl: 'sc-domain:esempio.it', startDate: '2026-11-01', endDate: '2026-11-28' };

describe('Search Analytics API: novità di novembre 2026', () => {
  it('mette i filtri multipli (filterLists) nello stesso gruppo dei filtri', async () => {
    const { client, calls } = fakeApi();
    await client.query({ ...base, filters: [{ dimension: 'page', operator: 'contains', expression: '/blog/' }], filterLists: [{ dimension: 'country', expressions: ['ita', 'che', 'deu'] }] });
    expect(calls[0]!.requestBody.dimensionFilterGroups).toEqual([{
      groupType: 'and',
      filters: [{ dimension: 'page', operator: 'contains', expression: '/blog/' }],
      filterLists: [{ dimension: 'country', expressions: ['ita', 'che', 'deu'] }],
    }]);
  });

  it('raggruppando per ora chiede i dati orari, e legge i metadati dei dati parziali', async () => {
    const { client, calls } = fakeApi({
      rows: [{ keys: ['2026-11-28T10:00:00-08:00'], clicks: 3, impressions: 40, ctr: 0.075, position: 6.2 }],
      metadata: { first_incomplete_hour: '2026-11-28T09:00:00-08:00' },
    });
    const r = await client.queryWithMetadata({ ...base, dimensions: ['hour'] });
    expect(calls[0]!.requestBody.dataState).toBe('hourly_all');
    expect(r.rows[0]!.keys.hour).toBe('2026-11-28T10:00:00-08:00');
    expect(r.metadata).toEqual({ firstIncompleteHour: '2026-11-28T09:00:00-08:00' });
  });

  it('passa il tipo webMultimodal e la dimensione brandedClassification', async () => {
    const { client, calls } = fakeApi({ rows: [{ keys: ['BRANDED'], clicks: 10, impressions: 100, ctr: 0.1, position: 2 }] });
    const rows = await client.query({ ...base, searchType: 'webMultimodal', dimensions: ['brandedClassification'] });
    expect(calls[0]!.requestBody).toMatchObject({ type: 'webMultimodal', dimensions: ['brandedClassification'] });
    expect(calls[0]!.requestBody.dataState).toBeUndefined();
    expect(rows[0]!.keys.brandedClassification).toBe('BRANDED');
  });

  it('spiega i vincoli invece di lasciare un errore generico dell\'API', () => {
    const err = (f: () => void) => { try { f(); } catch (e) { return e as SeoMcpError; } return null; };
    expect(err(() => validateQuery({ ...base, filters: [{ dimension: 'brandedClassification', operator: 'contains', expression: 'BRAND' }] }))?.code).toBe('INVALID_INPUT');
    expect(err(() => validateQuery({ ...base, dimensions: ['brandedClassification'], filters: [{ dimension: 'query', operator: 'contains', expression: 'scarpe' }] }))?.hint).toContain('includingRegex');
    expect(err(() => validateQuery({ ...base, filters: [{ dimension: 'country', operator: 'equals', expression: 'ita' }], filterLists: [{ dimension: 'country', expressions: ['che'] }] }))?.code).toBe('INVALID_INPUT');
    expect(err(() => validateQuery({ ...base, filters: [{ dimension: 'brandedClassification', operator: 'equals', expression: 'NON_BRANDED' }], filterLists: [{ dimension: 'device', expressions: ['MOBILE'] }] }))).toBeNull();
  });
});

describe('errori di Google tradotti per Search Console (issue #5)', () => {
  const failing = (status: number, message = '') => {
    const api = { searchanalytics: { query: async () => Promise.reject({ response: { status, data: { error: { message } } } }) } };
    return new GscClient(undefined, api as unknown as searchconsole_v1.Searchconsole);
  };
  const errorOf = async (status: number, message?: string) => (await failing(status, message).query(base).catch((e: unknown) => e)) as SeoMcpError;

  it('401: credenziali non valide, con il comando per rifare l\'autorizzazione', async () => {
    const e = await errorOf(401);
    expect(e.code).toBe('AUTH_FAILED');
    expect(e.hint).toContain('auth google');
  });

  it('403: nessun accesso alla proprietà, con come aggiungere l\'utente in Search Console', async () => {
    const e = await errorOf(403, 'User does not have sufficient permission for site');
    expect(e.code).toBe('PERMISSION_DENIED');
    expect(e.message).toContain('sc-domain:esempio.it');
    expect(e.hint).toContain('Utenti e autorizzazioni');
  });

  it('429: quota superata', async () => {
    expect((await errorOf(429)).code).toBe('QUOTA_EXCEEDED');
  });

  it('errore generico: UPSTREAM_ERROR', async () => {
    expect((await errorOf(500, 'Backend Error')).code).toBe('UPSTREAM_ERROR');
  });
});

describe('oltre 25.000 righe (issue #4)', () => {
  it('ripete la richiesta aumentando startRow finché arrivano righe', async () => {
    const sizes = [25_000, 25_000, 1_234];
    const starts: number[] = [];
    const api = { searchanalytics: { query: async (p: { requestBody: { startRow: number; rowLimit: number } }) => {
      starts.push(p.requestBody.startRow);
      const n = sizes[starts.length - 1] ?? 0;
      return { data: { rows: Array.from({ length: n }, (_, i) => ({ keys: [`q${p.requestBody.startRow + i}`], clicks: 1, impressions: 1, ctr: 1, position: 1 })) } };
    } } };
    const client = new GscClient(undefined, api as unknown as searchconsole_v1.Searchconsole);
    const r = await client.queryAll({ ...base, dimensions: ['query'] });
    expect(starts).toEqual([0, 25_000, 50_000]);
    expect(r).toMatchObject({ requests: 3, truncated: false });
    expect(r.rows).toHaveLength(51_234);
    expect(r.rows[50_000]!.keys.query).toBe('q50000');
  });

  it('si ferma al tetto e lo segnala', async () => {
    const limits: number[] = [];
    const api = { searchanalytics: { query: async (p: { requestBody: { rowLimit: number } }) => {
      limits.push(p.requestBody.rowLimit);
      return { data: { rows: Array.from({ length: p.requestBody.rowLimit }, () => ({ keys: ['x'], clicks: 1, impressions: 1, ctr: 1, position: 1 })) } };
    } } };
    const client = new GscClient(undefined, api as unknown as searchconsole_v1.Searchconsole);
    const r = await client.queryAll({ ...base, dimensions: ['query'] }, 30_000);
    expect(limits).toEqual([25_000, 5_000]);
    expect(r).toMatchObject({ truncated: true, requests: 2 });
    expect(r.rows).toHaveLength(30_000);
  });
});
