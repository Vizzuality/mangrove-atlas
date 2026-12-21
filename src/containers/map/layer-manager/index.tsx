import { useCallback, useMemo } from 'react';

import { Layer } from 'react-map-gl';

import { normalizeLayers } from '@/lib/layers/order';

import { useSyncActiveLayers } from '@/store/layers';
import { interactiveLayerIdsAtom } from '@/store/map';

import { useAtom } from 'jotai';

import { useSyncLocation } from 'hooks/use-sync-location';

import { BASEMAPS, LAYERS } from '@/containers/datasets';
import { NATIONAL_DASHBOARD_LOCATIONS } from '@/containers/layers/constants';
import { isBackgroundLayer } from '@/containers/layers/contextual-types';
import BasemapOverlays from '@/containers/map/basemap-overlays';
import { OVERLAYS_BOTTOM_ID } from '@/containers/map/basemap-overlays/sources';

import type { LayerProps } from 'types/layers';
import type { ContextualBasemapsId, WidgetSlugType } from 'types/widget';

const CountryBoundariesLayer = LAYERS['country-boundaries'];

const LayerManagerContainer = () => {
  const [layers] = useSyncActiveLayers();
  const [, setInteractiveLayerIds] = useAtom(interactiveLayerIdsAtom);

  const activeLayersIds = useMemo(() => layers?.map((l) => l?.id), [layers]);

  const ACTIVE_LAYERS = useMemo(() => {
    const filteredLayers = activeLayersIds?.filter(
      (layer: WidgetSlugType | ContextualBasemapsId | 'custom-area') => {
        return Object.keys(LAYERS).some((k) => layer?.includes(k));
      }
    );

    return filteredLayers;
  }, [activeLayersIds]);

  const { id } = useSyncLocation();

  const visibleLayers = !NATIONAL_DASHBOARD_LOCATIONS?.includes(id)
    ? ACTIVE_LAYERS?.filter((l) => !l?.includes('national_dashboard'))
    : ACTIVE_LAYERS;

  // Background layers (satellite imagery) always sit at the bottom, just above the basemap.
  const LAYERS_FILTERED = normalizeLayers((visibleLayers || []).map((l) => ({ id: l }))).map(
    (l) => l.id
  );

  // Stack, top to bottom: widget layers, contextual layers, background imagery, basemap.
  // Each layer goes before the anchor of the one above it.
  const widgetLayers = LAYERS_FILTERED.filter((l) => !isBackgroundLayer(l));
  const WIDGETS_BOTTOM_ID = widgetLayers.length ? `${widgetLayers.at(-1)}-bg` : 'custom-layers';
  const getBeforeId = (i: number) => {
    const layer = LAYERS_FILTERED[i];
    const prev = LAYERS_FILTERED[i - 1];
    if (isBackgroundLayer(layer) && (!prev || !isBackgroundLayer(prev))) return OVERLAYS_BOTTOM_ID;
    return prev ? `${prev}-bg` : 'custom-layers';
  };

  const handleAdd = useCallback(
    (styleIds: LayerProps['id'][]) => {
      setInteractiveLayerIds((prevInteractiveIds) => [...prevInteractiveIds, ...styleIds]);
    },
    [setInteractiveLayerIds]
  );

  const handleRemove = useCallback(
    (styleIds: LayerProps['id'][]) => {
      setInteractiveLayerIds((prevInteractiveIds) => [
        ...prevInteractiveIds.filter((id) => !styleIds?.includes(id)),
      ]);
    },
    [setInteractiveLayerIds]
  );

  return (
    <>
      <CountryBoundariesLayer
        id="country-boundaries-layer"
        beforeId="water"
        onAdd={handleAdd}
        onRemove={handleRemove}
      />

      {LAYERS_FILTERED.map(
        (layer, i) =>
          !isBackgroundLayer(layer) && (
            <Layer
              id={`${layer}-bg`}
              key={`${layer}-bg`}
              type="background"
              layout={{ visibility: 'none' }}
              beforeId={getBeforeId(i)}
            />
          )
      )}

      {/* Contextual layers (labels, boundaries, roads): above background imagery and the
          basemap, below every widget layer. Rendered between the two anchor groups
          because each one's beforeId must already exist. */}
      <BasemapOverlays beforeId={WIDGETS_BOTTOM_ID} />

      {LAYERS_FILTERED.map(
        (layer, i) =>
          isBackgroundLayer(layer) && (
            <Layer
              id={`${layer}-bg`}
              key={`${layer}-bg`}
              type="background"
              layout={{ visibility: 'none' }}
              beforeId={getBeforeId(i)}
            />
          )
      )}

      {LAYERS_FILTERED.map((layer, i) => {
        const layerId = Object.keys(LAYERS).find((k) => layer?.includes(k));

        const LayerComponent = LAYERS[layerId] || BASEMAPS[layerId];
        return (
          <LayerComponent
            id={layer}
            key={layer}
            beforeId={getBeforeId(i)}
            onAdd={handleAdd}
            onRemove={handleRemove}
          />
        );
      })}
    </>
  );
};

export default LayerManagerContainer;
