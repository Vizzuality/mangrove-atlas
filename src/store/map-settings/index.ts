import { atom } from 'jotai';
import { parseAsBoolean, parseAsString, parseAsStringLiteral, useQueryState } from 'nuqs';

export const mapSettingsAtom = atom<boolean>(false);

export function useSyncBasemapContextual() {
  return useQueryState('basemaps-contextual', parseAsString);
}

export const fullScreenAtom = atom<boolean>(false);

// Place label colour picked in Basemap settings. `null` (not in the URL) means the
// basemap's own default; 'none' hides the labels.
export const LABEL_THEMES = ['dark', 'light', 'none'] as const;
export type LabelTheme = (typeof LABEL_THEMES)[number];

export function useSyncMapLabels() {
  return useQueryState('labels', parseAsStringLiteral(LABEL_THEMES));
}

export function useSyncAdminBoundaries() {
  return useQueryState('boundaries', parseAsBoolean.withDefault(true));
}

export function useSyncRoads() {
  return useQueryState('roads', parseAsBoolean.withDefault(false));
}
