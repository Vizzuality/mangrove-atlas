import { indicatorFromLayers } from '@/store/widgets/commercial-fisheries';

const layer = (filter?: string) => ({
  id: 'mangrove_commercial_fisheries_production',
  opacity: '1',
  visibility: 'visible',
  filter,
});

describe('indicatorFromLayers', () => {
  it('uses the group saved in the layer filter', () => {
    expect(indicatorFromLayers([layer('crab')], 'finfish')).toBe('crab');
  });

  it('falls back when the layer is not active', () => {
    expect(indicatorFromLayers([], 'bivalve')).toBe('bivalve');
    expect(indicatorFromLayers(null, 'finfish')).toBe('finfish');
  });

  it('falls back when the filter is missing or not a group', () => {
    expect(indicatorFromLayers([layer()], 'shrimp')).toBe('shrimp');
    expect(indicatorFromLayers([layer('total')], 'finfish')).toBe('finfish');
  });

  it('ignores other layers', () => {
    expect(
      indicatorFromLayers(
        [{ id: 'mangrove_fisheries', filter: 'crab' }, layer('bivalve')],
        'finfish'
      )
    ).toBe('bivalve');
  });
});
