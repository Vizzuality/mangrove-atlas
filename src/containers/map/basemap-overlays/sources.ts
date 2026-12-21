import type { BasemapId } from '@/containers/datasets/contextual-layers/basemaps';

import type { OverlayStyleId } from './styles';

export const BASEMAP_OVERLAY_IDS = ['roads', 'boundaries', 'labels'] as const;

export type BasemapOverlayId = (typeof BASEMAP_OVERLAY_IDS)[number];

const labelVariant = (basemap: BasemapId) => (basemap === 'light' ? '-LBDark' : '-LBLight');
const isAdmin = (layerId: string) => layerId.startsWith('admin-');

type OverlayConfig = {
  style: OverlayStyleId;
  pick: (layerId: string, basemap: BasemapId) => boolean;
  forceVisible: boolean;
};

export const BASEMAP_OVERLAYS: Record<BasemapOverlayId, OverlayConfig> = {
  roads: { style: 'roads', pick: () => true, forceVisible: false },
  boundaries: { style: 'labels', pick: isAdmin, forceVisible: true },
  labels: {
    style: 'labels',
    pick: (layerId, basemap) => !isAdmin(layerId) && layerId.endsWith(labelVariant(basemap)),
    forceVisible: true,
  },
};

export const overlayAnchorId = (id: BasemapOverlayId) => `basemap-overlay-${id}`;

export const OVERLAYS_BOTTOM_ID = 'basemap-overlays-bottom';
