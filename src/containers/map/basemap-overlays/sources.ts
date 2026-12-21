/**
 * Mapbox styles drawn over the basemap and toggled from Basemap settings. Their sources
 * and layers are copied as they are in Mapbox Studio, above the basemap and below the
 * data layers, in this order (labels on top). `null` until a style exists for it.
 */
export const BASEMAP_OVERLAY_STYLES = {
  roads: 'mapbox://styles/globalmangrovewatch/cmtmwp5pd000501sd66o8493y',
  boundaries: null,
  labels: 'mapbox://styles/globalmangrovewatch/cmtmwgq9u000701si8tdm3c2r',
} as const satisfies Record<string, string | null>;

export type BasemapOverlayId = keyof typeof BASEMAP_OVERLAY_STYLES;

export const BASEMAP_OVERLAY_IDS = Object.keys(BASEMAP_OVERLAY_STYLES) as BasemapOverlayId[];

/** Hidden layer that marks where an overlay's layers go in the layer stack. */
export const overlayAnchorId = (id: BasemapOverlayId) => `basemap-overlay-${id}`;

/** Prefix for copied source and layer ids, so they never clash with the basemap's own. */
export const overlayPrefix = (id: BasemapOverlayId) => `basemap-overlay-${id}:`;

/** Hidden anchor under every contextual layer; background imagery goes below it. */
export const OVERLAYS_BOTTOM_ID = 'basemap-overlays-bottom';
