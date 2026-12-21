import { atom } from 'jotai';

import type { GroupedData } from '@/containers/datasets/fisheries/commercial-fisheries-production/types';

export const commercialFisheriesIndicatorAtom = atom<GroupedData['indicator']>('finfish');
