import { renderHook } from '@testing-library/react';

import { useLayers } from '@/containers/datasets/contextual-layers/country/hooks';

const ID = 'country-boundaries-layer';

describe('country boundaries useLayers', () => {
  it('shows the outline and zoom-faded fill by default', () => {
    const { result } = renderHook(() => useLayers({ id: ID }));
    const [line, fill] = result.current;

    expect(line.layout).toEqual({ visibility: 'visible' });
    expect(fill.id).toBe(ID);
    expect(fill.paint?.['fill-opacity']).toEqual(['interpolate', ['linear'], ['zoom'], 0, 1, 5, 0]);
  });

  it('hides the outline but keeps the fill mounted (clickable) when not visible', () => {
    const { result } = renderHook(() => useLayers({ id: ID, visible: false }));
    const [line, fill] = result.current;

    expect(line.layout).toEqual({ visibility: 'none' });
    expect(fill.id).toBe(ID);
    expect(fill.layout?.visibility).not.toBe('none');
    expect(fill.paint?.['fill-opacity']).toBe(0);
  });
});
