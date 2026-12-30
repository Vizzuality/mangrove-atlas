// Latitude band that holds every mangrove pixel (GMW v4 spans roughly 39°S to 32.5°N).
// Raster tilesets derived from the mangrove extent have no tiles outside it; giving
// Mapbox these bounds stops it requesting them, which otherwise 404 and log console errors.
export const MANGROVE_RASTER_BOUNDS: [number, number, number, number] = [-180, -40, 180, 33];
