import { Layer, Source, type LayerProps, type SourceProps } from 'react-map-gl';

import { useSyncBasemap } from '@/store/map';
import { useSyncAdminBoundaries, useSyncMapLabels, useSyncRoads } from '@/store/map-settings';

import {
  BASEMAP_OVERLAY_IDS,
  BASEMAP_OVERLAYS,
  OVERLAYS_BOTTOM_ID,
  overlayAnchorId,
  type BasemapOverlayId,
} from './sources';
import { OVERLAY_STYLES, type OverlayStyle, type OverlayStyleId } from './styles';

const STACK = [...BASEMAP_OVERLAY_IDS].reverse();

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

const sourcesOf = (styles: OverlayStyle[]) =>
  Object.values(
    Object.fromEntries(styles.flatMap(({ sources }) => sources.map((s) => [s.id, s])))
  ) as OverlayStyle['sources'];

const BasemapOverlays = ({ beforeId }: { beforeId: string }) => {
  const [roads] = useSyncRoads();
  const [boundaries] = useSyncAdminBoundaries();
  const [labels] = useSyncMapLabels();
  const [basemap] = useSyncBasemap();

  const visible: Record<BasemapOverlayId, boolean> = { roads, boundaries, labels };
  const styleNeeded = (style: OverlayStyleId) =>
    BASEMAP_OVERLAY_IDS.some((id) => visible[id] && BASEMAP_OVERLAYS[id].style === style);

  const sources = sourcesOf(
    (Object.keys(OVERLAY_STYLES) as OverlayStyleId[])
      .filter(styleNeeded)
      .map((style) => OVERLAY_STYLES[style])
  );

  return (
    <>
      <OverlayAnchors beforeId={beforeId} />

      {sources.map(({ id, spec }) => (
        <Source key={id} {...({ ...spec, id } as SourceProps)} />
      ))}

      {BASEMAP_OVERLAY_IDS.map((id) => {
        const { style, pick, forceVisible } = BASEMAP_OVERLAYS[id];
        if (!visible[id]) return null;

        return OVERLAY_STYLES[style].layers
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
