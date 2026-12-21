import type { BasemapId } from '@/containers/datasets/contextual-layers/basemaps';

/** Mapbox Studio styles the contextual layers are copied from. */
export const OVERLAY_STYLES = {
  roads: 'mapbox://styles/globalmangrovewatch/cmtmwp5pd000501sd66o8493y',
  // Also holds the admin boundary lines (admin-*).
  labels: 'mapbox://styles/globalmangrovewatch/cmtmwgq9u000701si8tdm3c2r',
} as const;

export type OverlayStyleId = keyof typeof OVERLAY_STYLES;

/** Contextual layers toggled from Basemap settings, bottom to top. */
export const BASEMAP_OVERLAY_IDS = ['roads', 'boundaries', 'labels'] as const;

export type BasemapOverlayId = (typeof BASEMAP_OVERLAY_IDS)[number];

// The labels style keeps every label twice: `-LBDark` (dark text, for the light basemap)
// and `-LBLight` (light text, for dark and satellite).
const labelVariant = (basemap: BasemapId) => (basemap === 'light' ? '-LBDark' : '-LBLight');
const isAdmin = (layerId: string) => layerId.startsWith('admin-');

type OverlayConfig = {
  style: OverlayStyleId;
  /** Which of the style's layers (original Studio ids) belong to this overlay. */
  pick: (layerId: string, basemap: BasemapId) => boolean;
  /** Draw the picked layers even when they are saved hidden in Studio. */
  forceVisible: boolean;
};

export const BASEMAP_OVERLAYS: Record<BasemapOverlayId, OverlayConfig> = {
  roads: { style: 'roads', pick: () => true, forceVisible: false },
  // The labels style saves every layer hidden, so the picked ones are forced on.
  boundaries: { style: 'labels', pick: isAdmin, forceVisible: true },
  labels: {
    style: 'labels',
    pick: (layerId, basemap) => !isAdmin(layerId) && layerId.endsWith(labelVariant(basemap)),
    forceVisible: true,
  },
};

/** Hidden layer that marks where an overlay's layers go in the layer stack. */
export const overlayAnchorId = (id: BasemapOverlayId) => `basemap-overlay-${id}`;

/** Prefix for copied source and layer ids, so they never clash with the basemap's own. */
export const overlayPrefix = (id: OverlayStyleId) => `basemap-overlay-${id}:`;

/** Hidden anchor under every contextual layer; background imagery goes below it. */
export const OVERLAYS_BOTTOM_ID = 'basemap-overlays-bottom';
