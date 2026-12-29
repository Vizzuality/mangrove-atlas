import { atom } from 'jotai';
import { parseAsBoolean, parseAsString, useQueryState } from 'nuqs';

export const mapSettingsAtom = atom<boolean>(false);

export function useSyncBasemapContextual() {
  return useQueryState('basemaps-contextual', parseAsString);
}

export const fullScreenAtom = atom<boolean>(false);

export function useSyncMapLabels() {
  return useQueryState('labels', parseAsBoolean.withDefault(false));
}

export function useSyncAdminBoundaries() {
  return useQueryState('boundaries', parseAsBoolean.withDefault(false));
}

export function useSyncCountryBoundaries() {
  return useQueryState('country-boundaries', parseAsBoolean.withDefault(true));
}

export function useSyncRoads() {
  return useQueryState('roads', parseAsBoolean.withDefault(false));
}
