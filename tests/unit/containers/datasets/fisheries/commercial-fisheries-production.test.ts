import {
  INDICATOR_INFO,
  indicatorInfo,
} from '@/containers/datasets/fisheries/commercial-fisheries-production/constants';

describe('indicatorInfo', () => {
  it.each([
    ['finfish', 'Mangrove Finfish Enhancement'],
    ['crab', 'Mangrove Crab Enhancement'],
    ['shrimp', 'Mangrove Prawn Enhancement'],
    ['bivalve', 'Mangrove Bivalve Enhancement'],
  ] as const)('returns the %s metadata', (indicator, title) => {
    expect(indicatorInfo(indicator).title).toBe(title);
  });

  it('falls back to finfish, the widget default, when no group is given', () => {
    expect(indicatorInfo()).toBe(INDICATOR_INFO.finfish);
  });

  it('keeps each group coverage statement', () => {
    expect(INDICATOR_INFO.finfish.overview).toContain('not available for West and Central Africa');
    expect(INDICATOR_INFO.crab.overview).toContain('not available for West and Central Africa');
    expect(INDICATOR_INFO.shrimp.overview).toContain(
      'only available for the Indian Ocean, Red Sea, and Western Pacific'
    );
    expect(INDICATOR_INFO.bivalve.overview).toContain('one species of bivalve');
  });
});

describe('dataUrl', () => {
  it('links the bivalve data download only', () => {
    expect(INDICATOR_INFO.bivalve.dataUrl).toBe('https://doi.org/10.5281/zenodo.14965669');
    expect(INDICATOR_INFO.finfish.dataUrl).toBeUndefined();
    expect(INDICATOR_INFO.crab.dataUrl).toBeUndefined();
    expect(INDICATOR_INFO.shrimp.dataUrl).toBeUndefined();
  });
});
