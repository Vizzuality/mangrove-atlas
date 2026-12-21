import { Layer, Source, type LayerProps, type SourceProps } from 'react-map-gl';

import { useSyncBasemap } from '@/store/map';
import { useSyncAdminBoundaries, useSyncMapLabels, useSyncRoads } from '@/store/map-settings';

import { useOverlayStyle, type OverlayStyle } from './hooks';
import {
  BASEMAP_OVERLAY_IDS,
  BASEMAP_OVERLAYS,
  OVERLAY_STYLES,
  OVERLAYS_BOTTOM_ID,
  overlayAnchorId,
  type BasemapOverlayId,
  type OverlayStyleId,
} from './sources';

// Top of the stack first: labels > boundaries > roads.
const STACK = [...BASEMAP_OVERLAY_IDS].reverse();

/**
 * One hidden anchor per contextual layer, chained with beforeId under `beforeId`
 * (the lowest widget layer anchor), so they sit above the basemap and below widget layers.
 */
const OverlayAnchors = ({ beforeId }: { beforeId: string }) => (
  <>
    {STACK.map((id, i) => (
      <Layer
        key={id}
        id={overlayAnchorId(id)}
        type="background"
        layout={{ visibility: 'none' }}
        beforeId={i === 0 ? beforeId : overlayAnchorId(STACK[i - 1])}
      />
    ))}
    <Layer
      id={OVERLAYS_BOTTOM_ID}
      type="background"
      layout={{ visibility: 'none' }}
      beforeId={overlayAnchorId(STACK.at(-1))}
    />
  </>
);

/** Sources of one Studio style, shared by every overlay that reads from it. */
const StyleSources = ({ data }: { data: OverlayStyle }) => (
  <>
    {data.sources.map(({ id, spec }) => (
      <Source key={id} {...({ ...spec, id } as SourceProps)} />
    ))}
  </>
);

/** Contextual labels, admin boundaries and roads from Basemap settings. */
const BasemapOverlays = ({ beforeId }: { beforeId: string }) => {
  const [roads] = useSyncRoads();
  const [boundaries] = useSyncAdminBoundaries();
  const [labels] = useSyncMapLabels();
  const [basemap] = useSyncBasemap();

  const visible: Record<BasemapOverlayId, boolean> = { roads, boundaries, labels };
  const styleNeeded = (style: OverlayStyleId) =>
    BASEMAP_OVERLAY_IDS.some((id) => visible[id] && BASEMAP_OVERLAYS[id].style === style);

  const styles: Record<OverlayStyleId, OverlayStyle | undefined> = {
    roads: useOverlayStyle('roads', styleNeeded('roads')).data,
    labels: useOverlayStyle('labels', styleNeeded('labels')).data,
  };

  return (
    <>
      <OverlayAnchors beforeId={beforeId} />

      {(Object.keys(OVERLAY_STYLES) as OverlayStyleId[]).map((style) => {
        const data = styles[style];
        return styleNeeded(style) && data ? <StyleSources key={style} data={data} /> : null;
      })}

      {BASEMAP_OVERLAY_IDS.map((id) => {
        const { style, pick, forceVisible } = BASEMAP_OVERLAYS[id];
        const data = styles[style];
        if (!visible[id] || !data) return null;

        return data.layers
          .filter(({ studioId }) => pick(studioId, basemap))
          .map(({ layer }) => (
            <Layer
              key={layer.id}
              {...({
                ...layer,
                ...(forceVisible && { layout: { ...layer.layout, visibility: 'visible' } }),
              } as LayerProps)}
              beforeId={overlayAnchorId(id)}
            />
          ));
      })}
    </>
  );
};

export default BasemapOverlays;
