import type { LayerProps } from 'react-map-gl';

import type { SourceSpecification } from 'mapbox-gl';

import labels from './labels.json';
import roads from './roads.json';

export type OverlayStyleId = 'roads' | 'labels';

type StudioStyle = {
  sources: Record<string, unknown>;
  layers: { id: string; source?: string }[];
};

export type OverlayStyle = {
  sources: { id: string; spec: SourceSpecification }[];
  layers: { studioId: string; layer: LayerProps }[];
};

export const overlaySourceId = (sourceId: string) => `basemap-overlay-source:${sourceId}`;

const overlayPrefix = (id: OverlayStyleId) => `basemap-overlay-${id}:`;

const toOverlayStyle = (id: OverlayStyleId, style: StudioStyle): OverlayStyle => ({
  sources: Object.entries(style.sources).map(([sourceId, spec]) => ({
    id: overlaySourceId(sourceId),
    spec: spec as SourceSpecification,
  })),
  layers: style.layers.map((layer) => ({
    studioId: layer.id,
    layer: {
      ...layer,
      id: `${overlayPrefix(id)}${layer.id}`,
      ...(layer.source && { source: overlaySourceId(layer.source) }),
    } as LayerProps,
  })),
});

export const OVERLAY_STYLES: Record<OverlayStyleId, OverlayStyle> = {
  roads: toOverlayStyle('roads', roads),
  labels: toOverlayStyle('labels', labels),
};
