import { useEffect } from 'react';

import { useMap } from 'react-map-gl';

import { applyLabelTheme } from '@/lib/map/basemap-settings';

import { useSyncMapLabels } from '@/store/map-settings';

/**
 * Applies the "Dark labels" / "Light labels" choice from Basemap settings to the
 * basemap's own label layers. Rendered inside <Map>; re-applies after every style
 * reload because switching basemap restores the style's original label paint.
 */
const BasemapLabels = () => {
  const { current: mapRef } = useMap();
  const [labels] = useSyncMapLabels();

  useEffect(() => {
    const map = mapRef?.getMap();
    // Not in the URL: leave the basemap's own label styling untouched.
    if (!map || !labels) return;

    const apply = () => applyLabelTheme(map, labels);
    if (map.isStyleLoaded()) apply();
    map.on('style.load', apply);
    return () => {
      map.off('style.load', apply);
    };
  }, [mapRef, labels]);

  return null;
};

export default BasemapLabels;
