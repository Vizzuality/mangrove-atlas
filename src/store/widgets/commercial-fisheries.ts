import { useSyncActiveLayers } from '@/store/layers';

import { atom, useAtom } from 'jotai';

import type { GroupedData } from '@/containers/datasets/fisheries/commercial-fisheries-production/types';

type Indicator = GroupedData['indicator'];

const LAYER_ID = 'mangrove_commercial_fisheries_production';
const INDICATORS: Indicator[] = ['finfish', 'shrimp', 'crab', 'bivalve'];

const isIndicator = (value: unknown): value is Indicator => INDICATORS.includes(value as Indicator);

export const commercialFisheriesIndicatorAtom = atom<Indicator>('finfish');

export const indicatorFromLayers = (
  layers: { id: string; filter?: unknown }[] | null | undefined,
  fallback: Indicator
): Indicator => {
  const filter = layers?.find((layer) => layer.id === LAYER_ID)?.filter;
  return isIndicator(filter) ? filter : fallback;
};

export function useCommercialFisheriesIndicator() {
  const [stored, setStored] = useAtom(commercialFisheriesIndicatorAtom);
  const [activeLayers] = useSyncActiveLayers();

  return [indicatorFromLayers(activeLayers, stored), setStored] as const;
}
