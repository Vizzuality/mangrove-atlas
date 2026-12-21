import { Layer, Source, type SourceProps } from 'react-map-gl';

import { useSyncAdminBoundaries, useSyncMapLabels, useSyncRoads } from '@/store/map-settings';

import { useOverlayStyle } from './hooks';
import {
  BASEMAP_OVERLAY_IDS,
  OVERLAYS_BOTTOM_ID,
  overlayAnchorId,
  type BasemapOverlayId,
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

const Overlay = ({ id, visible }: { id: BasemapOverlayId; visible: boolean }) => {
  const { data } = useOverlayStyle(id, visible);
  if (!visible || !data) return null;

  return (
    <>
      {data.sources.map(({ id: sourceId, spec }) => (
        <Source key={sourceId} {...({ ...spec, id: sourceId } as SourceProps)} />
      ))}
      {data.layers.map((layer) => (
        <Layer key={layer.id} {...layer} beforeId={overlayAnchorId(id)} />
      ))}
    </>
  );
};

/** Contextual labels, admin boundaries and roads from Basemap settings. */
const BasemapOverlays = ({ beforeId }: { beforeId: string }) => {
  const [roads] = useSyncRoads();
  const [boundaries] = useSyncAdminBoundaries();
  const [labels] = useSyncMapLabels();

  const visible: Record<BasemapOverlayId, boolean> = {
    roads,
    boundaries,
    labels,
  };

  return (
    <>
      <OverlayAnchors beforeId={beforeId} />
      {BASEMAP_OVERLAY_IDS.map((id) => (
        <Overlay key={id} id={id} visible={visible[id]} />
      ))}
    </>
  );
};

export default BasemapOverlays;
