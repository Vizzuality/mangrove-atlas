import { Layer, Source, type SourceProps } from 'react-map-gl';

import { useSyncAdminBoundaries, useSyncMapLabels, useSyncRoads } from '@/store/map-settings';

import { useOverlayStyle } from './hooks';
import { BASEMAP_OVERLAY_IDS, overlayAnchorId, type BasemapOverlayId } from './sources';

/**
 * Must render before <LayerManager />: the anchors are then added before the data layers,
 * so data layers (also placed before 'custom-layers') always land above them.
 */
const OverlayAnchors = () => (
  <>
    {BASEMAP_OVERLAY_IDS.map((id) => (
      <Layer
        key={id}
        id={overlayAnchorId(id)}
        type="background"
        layout={{ visibility: 'none' }}
        beforeId="custom-layers"
      />
    ))}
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

/** Roads, admin boundaries and labels from Basemap settings, on top of the basemap. */
const BasemapOverlays = () => {
  const [roads] = useSyncRoads();
  const [boundaries] = useSyncAdminBoundaries();
  const [labels] = useSyncMapLabels();

  const visible: Record<BasemapOverlayId, boolean> = {
    roads,
    boundaries,
    labels: labels !== 'none',
  };

  return (
    <>
      <OverlayAnchors />
      {BASEMAP_OVERLAY_IDS.map((id) => (
        <Overlay key={id} id={id} visible={visible[id]} />
      ))}
    </>
  );
};

export default BasemapOverlays;
