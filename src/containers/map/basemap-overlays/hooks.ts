import type { LayerProps } from 'react-map-gl';

import { useQuery } from '@tanstack/react-query';
import type { SourceSpecification, StyleSpecification } from 'mapbox-gl';

import { env } from 'env.mjs';

import { OVERLAY_STYLES, overlayPrefix, type OverlayStyleId } from './sources';

export type OverlayStyle = {
  sources: { id: string; spec: SourceSpecification }[];
  layers: { studioId: string; layer: LayerProps }[];
};

const styleApiUrl = (styleUrl: string) =>
  `https://api.mapbox.com/styles/v1/${styleUrl.replace('mapbox://styles/', '')}?access_token=${env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}`;

const toOverlayStyle = (id: OverlayStyleId, style: StyleSpecification): OverlayStyle => {
  const prefix = overlayPrefix(id);

  return {
    sources: Object.entries(style.sources ?? {}).map(([sourceId, spec]) => ({
      id: `${prefix}${sourceId}`,
      spec,
    })),
    layers: (style.layers ?? [])
      .filter((layer) => layer.type !== 'background')
      .map((layer) => {
        const copy = { ...layer, id: `${prefix}${layer.id}` } as LayerProps & { source?: unknown };
        if (typeof copy.source === 'string') copy.source = `${prefix}${copy.source}`;
        return { studioId: layer.id, layer: copy as LayerProps };
      }),
  };
};

export function useOverlayStyle(id: OverlayStyleId, enabled: boolean) {
  const styleUrl = OVERLAY_STYLES[id];

  return useQuery({
    queryKey: ['basemap-overlay-style', styleUrl],
    queryFn: async () => {
      const response = await fetch(styleApiUrl(styleUrl));
      if (!response.ok) throw new Error(`Mapbox style ${styleUrl}: ${response.status}`);
      return toOverlayStyle(id, (await response.json()) as StyleSpecification);
    },
    enabled,
    staleTime: Infinity,
  });
}
