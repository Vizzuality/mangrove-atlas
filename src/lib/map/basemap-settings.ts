import type { LabelTheme } from '@/store/map-settings';

import type { BasemapId } from '@/containers/datasets/contextual-layers/basemaps';

/** Place label layers shared by the light, dark and satellite basemap styles. */
export const LABEL_LAYER_IDS = ['Country', 'State', 'Settlement'] as const;

type StyleLayerTarget = {
  getLayer: (id: string) => unknown;
  setLayoutProperty: (id: string, name: string, value: unknown) => void;
  setPaintProperty: (id: string, name: string, value: unknown) => void;
};

const LABEL_COLORS: Record<Exclude<LabelTheme, 'none'>, { text: string; halo: string }> = {
  dark: { text: 'rgba(0, 0, 0, 0.85)', halo: 'rgba(255, 255, 255, 0.8)' },
  light: { text: '#ffffff', halo: 'rgba(0, 0, 0, 0.6)' },
};

/** Light basemap ships dark labels; dark and satellite ship light ones. */
export const getDefaultLabelTheme = (basemap: BasemapId): Exclude<LabelTheme, 'none'> =>
  basemap === 'light' ? 'dark' : 'light';

/**
 * Recolours or hides the basemap's place labels. Safe to call before the style has
 * every layer (missing ids are skipped) and again after each style reload.
 */
export function applyLabelTheme(map: StyleLayerTarget, theme: LabelTheme) {
  for (const id of LABEL_LAYER_IDS) {
    if (!map.getLayer(id)) continue;

    if (theme === 'none') {
      map.setLayoutProperty(id, 'visibility', 'none');
      continue;
    }

    map.setLayoutProperty(id, 'visibility', 'visible');
    map.setPaintProperty(id, 'text-color', LABEL_COLORS[theme].text);
    map.setPaintProperty(id, 'text-halo-color', LABEL_COLORS[theme].halo);
  }
}
