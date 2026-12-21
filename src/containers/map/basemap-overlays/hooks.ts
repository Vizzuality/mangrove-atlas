import type { LayerProps } from 'react-map-gl';

import { useQuery } from '@tanstack/react-query';
import type { SourceSpecification, StyleSpecification } from 'mapbox-gl';

import { env } from 'env.mjs';

import { BASEMAP_OVERLAY_STYLES, overlayPrefix, type BasemapOverlayId } from './sources';

export type OverlayStyle = {
  sources: { id: string; spec: SourceSpecification }[];
  layers: LayerProps[];
};

/** mapbox://styles/{user}/{id} → Styles API URL. */
const styleApiUrl = (styleUrl: string) =>
  `https://api.mapbox.com/styles/v1/${styleUrl.replace('mapbox://styles/', '')}?access_token=${env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}`;

/** Copies the style's sources and layers with prefixed ids so they can sit in the basemap. */
const toOverlayStyle = (id: BasemapOverlayId, style: StyleSpecification): OverlayStyle => {
  const prefix = overlayPrefix(id);

  return {
    sources: Object.entries(style.sources ?? {}).map(([sourceId, spec]) => ({
      id: `${prefix}${sourceId}`,
      spec,
    })),
    // A Studio style usually starts with an opaque background, which would hide the basemap.
    layers: (style.layers ?? [])
      .filter((layer) => layer.type !== 'background')
      .map((layer) => {
        const copy = { ...layer, id: `${prefix}${layer.id}` } as LayerProps & { source?: unknown };
        if (typeof copy.source === 'string') copy.source = `${prefix}${copy.source}`;
        return copy as LayerProps;
      }),
  };
};

export function useOverlayStyle(id: BasemapOverlayId, enabled: boolean) {
  const styleUrl = BASEMAP_OVERLAY_STYLES[id];

  return useQuery({
    queryKey: ['basemap-overlay-style', styleUrl],
    queryFn: async () => {
      const response = await fetch(styleApiUrl(styleUrl as string));
      if (!response.ok) throw new Error(`Mapbox style ${styleUrl}: ${response.status}`);
      return toOverlayStyle(id, (await response.json()) as StyleSpecification);
    },
    enabled: enabled && !!styleUrl,
    staleTime: Infinity,
  });
}
