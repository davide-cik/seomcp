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
