import { MANGROVE_RASTER_BOUNDS } from '@/containers/datasets/constants';
import {
  formatAxisTick,
  getEvenlySpacedTicks,
  getFormat,
  getNetChangeSources,
  getWidgetData,
  getYearInSeries,
} from '@/containers/datasets/net-change/hooks';
import type { Data } from '@/containers/datasets/net-change/types';

// The raster member of react-map-gl's SourceProps union — the only variant
// getNetChangeSources emits. Narrow to it so `tiles` is accessible in asserts.
type RasterSource = { id: string; type: 'raster'; tiles: string[] };

const rows = [
  { year: 2000, net_change: 0, gain: 0, loss: 0 },
  { year: 2010, net_change: 5, gain: 8, loss: 3 },
  { year: 2020, net_change: -2, gain: 4, loss: 6 },
] as unknown as Data[];

describe('getFormat', () => {
  it('formats with decimals derived from magnitude', () => {
    expect(getFormat(0.5)).toBe('0.5');
    expect(getFormat(0.123)).toBe('0.1');
  });
});

describe('formatAxisTick', () => {
  // Regression for GMW-1071: getWidgetData already converts km²→ha (×100), so the
  // axis formatter must format the value as-is and never re-apply the factor.
  it('formats the value as-is without re-scaling (no double km²→ha convert)', () => {
    expect(formatAxisTick(5000)).toBe('5,000');
    expect(formatAxisTick(5000)).not.toBe('500,000');
  });

  it('feeding it the ha-converted value yields 100× the km² label, not 10000×', () => {
    const km2Value = 50;
    const haValue = km2Value * 100; // what getWidgetData produces for unit 'ha'
    expect(formatAxisTick(km2Value)).toBe('50');
    expect(formatAxisTick(haValue)).toBe('5,000');
  });

  it('keeps the sign for below-baseline (loss) values', () => {
    expect(formatAxisTick(-3000)).toBe('-3,000');
  });

  it('returns numeric 0 when the formatted value rounds to zero', () => {
    expect(formatAxisTick(0)).toBe(0);
  });
});

describe('getWidgetData', () => {
  it('returns null for empty/nullish input', () => {
    expect(getWidgetData(null as unknown as Data[])).toBeNull();
    expect(getWidgetData([])).toBeNull();
  });

  it('orders rows ascending by year', () => {
    const result = getWidgetData(rows)!;
    expect(result.map((r) => r.year)).toEqual([2000, 2010, 2020]);
  });

  it('zeroes gain/loss for the first year and negates loss otherwise', () => {
    const result = getWidgetData(rows)!;
    expect(result[0].Gain).toBe(0);
    expect(result[0].Loss).toBe(0);
    expect(result[1].Gain).toBe(8);
    expect(result[1].Loss).toBe(-3);
  });

  it('scales gain/loss by 100 when unit is ha', () => {
    const km = getWidgetData(rows)!;
    const ha = getWidgetData(rows, 'ha')!;
    expect(ha[1].Gain).toBe(km[1].Gain * 100);
    expect(ha[1].Loss).toBe(km[1].Loss * 100);
  });

  it('attaches Gain, Loss and Net result settings entries carrying the unit', () => {
    const result = getWidgetData(rows, 'ha')!;
    expect(result[1].settings.map((s) => s.label)).toEqual(['Net result', 'Loss', 'Gain']);
    expect(result[1].settings.every((s) => s.unit === 'ha')).toBe(true);
    expect(result[1].direction).toBe('horizontal');
  });

  it('exposes the cumulative net result under the Net result key', () => {
    const result = getWidgetData(rows)!;
    // cumulative: [0, 0+5, 5+(-2)] = [0, 5, 3]
    expect(result[0]['Net result']).toBe(0);
    expect(result[1]['Net result']).toBe(5);
    expect(result[2]['Net result']).toBe(3);
  });
});

describe('getEvenlySpacedTicks', () => {
  it('returns the values unchanged when they already fit within maxTicks', () => {
    expect(getEvenlySpacedTicks([1996, 2000, 2004], 5)).toEqual([1996, 2000, 2004]);
  });

  it('always includes the first and last value', () => {
    const years = [1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020, 2025];
    const ticks = getEvenlySpacedTicks(years, 5);
    expect(ticks[0]).toBe(1985);
    expect(ticks[ticks.length - 1]).toBe(2025);
  });

  it('picks a uniform index step so gaps are equal (may return fewer than maxTicks)', () => {
    const years = Array.from({ length: 40 }, (_, i) => 1986 + i); // 1986..2025
    const ticks = getEvenlySpacedTicks(years, 5);
    // n-1 = 39 = 3 * 13; the largest divisor <= maxTicks-1 (4) is 3, so 4 ticks
    // at a constant step of 13 indices — perfectly even, endpoints included.
    expect(ticks).toEqual([1986, 1999, 2012, 2025]);
  });

  it('falls back to rounded spacing when the span has no fitting divisor (prime)', () => {
    const years = Array.from({ length: 24 }, (_, i) => 2002 + i); // n-1 = 23 (prime)
    const ticks = getEvenlySpacedTicks(years, 5);
    expect(ticks[0]).toBe(2002);
    expect(ticks[ticks.length - 1]).toBe(2025);
    expect(ticks.length).toBeLessThanOrEqual(5);
  });

  it('dedupes when rounding lands on the same index', () => {
    const ticks = getEvenlySpacedTicks([2019, 2020, 2021, 2022], 6);
    expect(ticks).toEqual([...new Set(ticks)]);
  });

  it('is safe for empty/nullish input', () => {
    expect(getEvenlySpacedTicks([], 5)).toEqual([]);
    expect(getEvenlySpacedTicks(undefined as unknown as number[], 5)).toEqual([]);
  });
});

describe('getNetChangeSources', () => {
  const years = [1986, 1996, 2007, 2015, 2020, 2025];

  it('builds one combined raster source per year in the (start, end] window', () => {
    const sources = getNetChangeSources(years, 1996, 2020);
    // exclusive lower bound (1996 dropped), inclusive upper bound (2020 kept)
    expect(sources.map((s) => s.id)).toEqual([
      'net-change-2007',
      'net-change-2015',
      'net-change-2020',
    ]);
  });

  it('points each source at the gain-loss-v4 combined tileset for its year', () => {
    const [source] = getNetChangeSources(years, 1996, 2020) as RasterSource[];
    expect(source).toMatchObject({
      id: 'net-change-2007',
      type: 'raster',
      // Mapbox only reads lowercase minzoom/maxzoom; camelCase is ignored and
      // the map requests non-existent tiles above z12.
      minzoom: 0,
      maxzoom: 12,
      bounds: MANGROVE_RASTER_BOUNDS,
    });
    expect(source.tiles).toEqual([
      'https://storage.googleapis.com/mangrove_atlas/staging/tilesets/gain-loss-v4/2007/{z}/{x}/{y}.png',
    ]);
  });

  it('emits a single source per year (no separate gain/loss)', () => {
    const sources = getNetChangeSources(years, 2015, 2025) as RasterSource[];
    expect(sources).toHaveLength(2); // 2020, 2025
    expect(sources.every((s) => s.tiles?.length === 1)).toBe(true);
    expect(sources.every((s) => !/\/(gain|loss)\//.test(s.tiles[0]))).toBe(true);
  });

  it('excludes the start year and returns empty when the window is degenerate', () => {
    expect(getNetChangeSources(years, 2025, 2025)).toEqual([]);
  });
});

describe('getWidgetData — missing values', () => {
  it('treats a missing net_change / gain / loss as 0 instead of poisoning the series', () => {
    const withGaps = [
      { year: 2000, net_change: 0, gain: 0, loss: 0 },
      { year: 2010, net_change: undefined, gain: undefined, loss: 3 },
      { year: 2020, net_change: -2, gain: 4, loss: undefined },
    ] as unknown as Data[];
    const result = getWidgetData(withGaps, 'km²')!;
    expect(result.map((d) => d['Net result'])).toEqual([0, 0, -2]);
    expect(JSON.stringify(result)).not.toMatch(/NaN/);
  });
});

describe('getYearInSeries', () => {
  const years = [2000, 2010, 2020];

  it('keeps a year that exists in the series', () => {
    expect(getYearInSeries(2010, years, 2000)).toBe(2010);
  });

  it('falls back when the year is stale (from another location) or unset', () => {
    expect(getYearInSeries(1996, years, 2000)).toBe(2000);
    expect(getYearInSeries(null, years, 2020)).toBe(2020);
    expect(getYearInSeries(2010, undefined, undefined)).toBeUndefined();
  });
});
