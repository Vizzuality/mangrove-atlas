import { useCallback } from 'react';

import type { LayerProps, SourceProps } from 'react-map-gl';

import { formatOrNull, numberFormat } from '@/lib/format';

import { analysisAtom } from '@/store/analysis';
import { drawingToolAtom, drawingUploadToolAtom } from '@/store/drawing-tool';
import { BiomassYearSettings } from '@/store/widgets/biomass';

import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useAtomValue } from 'jotai';

import type { AnalysisResponse } from 'hooks/analysis';
import { useSyncLocation } from 'hooks/use-sync-location';

import { MANGROVE_RASTER_BOUNDS } from '@/containers/datasets/constants';
import { useLocation } from '@/containers/datasets/locations/hooks';

import { Visibility } from '@/types/layers';
import { env } from 'env.mjs';
import type { UseParamsOptions } from 'types/widget';

import API, { AnalysisAPI } from 'services/api';

import { years as BIOMASS_YEARS } from './constants';
import Tooltip from './tooltip';
import type { BiomassData, ColorKeysTypes, Data, DataResponse } from './types';

export const widgetSlug = 'aboveground_biomass';

const COLORS = ['#EAF19D', '#B8E98E', '#1B97C1', '#1C52A3', '#13267F'];

export const getColorKeys = (data: Data[] = []) =>
  data?.reduce((acc, d, i) => {
    return {
      ...acc,
      [d.indicator]: COLORS[i],
    };
  }, {} satisfies ColorKeysTypes);
// widget data
export function useMangroveBiomass(
  params?: UseParamsOptions,
  queryOptions?: Omit<UseQueryOptions<DataResponse>, 'queryKey'>
): BiomassData {
  const currentYear = useAtomValue(BiomassYearSettings);
  const { customGeojson } = useAtomValue(drawingToolAtom);
  const { uploadedGeojson } = useAtomValue(drawingUploadToolAtom);
  const { enabled: isAnalysisEnabled } = useAtomValue(analysisAtom);

  const { type: locationType, id } = useSyncLocation();
  const { data: { name: location, id: currentLocation, location_id } = {} } = useLocation(
    id,
    locationType
  );

  const geojson = customGeojson || uploadedGeojson;

  const fetchMangroveBiomass = useCallback(
    async ({ signal }: { signal?: AbortSignal }) => {
      if (isAnalysisEnabled) {
        return AnalysisAPI.request<AnalysisResponse<DataResponse> | AxiosError>({
          method: 'post',
          url: `/${env.NEXT_PUBLIC_ANALYSIS_API_PATH}`,
          data: {
            geometry: geojson,
          },
          params: {
            'widgets[]': 'mangrove_biomass',
          },
          signal,
        }).then(({ data }) => data['mangrove_biomass']);
      }

      return API.request<DataResponse>({
        method: 'GET',
        url: '/widgets/aboveground_biomass',
        params: {
          ...(!!location_id && location_id !== 'worldwide' && { location_id: currentLocation }),
          ...(!!currentYear && { year: currentYear }),
          ...params,
        },
      }).then(({ data }) => data);
    },
    [geojson, isAnalysisEnabled, location_id, currentLocation, currentYear, params]
  );

  const query = useQuery({
    // currentYear is sent to the API, so it must be in the key to refetch on change.
    queryKey: [widgetSlug, params, geojson, location_id, currentYear],
    queryFn: fetchMangroveBiomass,
    placeholderData: {
      data: [],
      metadata: {
        avg_aboveground_biomass: [
          {
            value: null,
          },
        ],
      },
    } as unknown as DataResponse,
    ...queryOptions,
    // GMW-1067: skip fetching in the reset transition — analysis just disabled while the
    // URL is still /custom-area (would GET ?location_id=custom-area → 400), or analysis
    // enabled with no geometry yet (would POST a null geometry → 400).
    enabled:
      (isAnalysisEnabled ? !!geojson : location_id !== 'custom-area') &&
      (queryOptions?.enabled ?? true),
  });
  const { data, isError, isFetching, refetch, isFetched } = query;
  // A failed request also counts as "fetched" (with the empty placeholder data); keep it
  // out of noData so the widget shows the error state instead.
  const noData = !isError && isFetched && !data?.data?.length;

  const years = data?.metadata?.year;
  // The year atom is set from the main API and never reset; the analysis response can carry
  // a different year, so only keep it when this response has it (else "NaN t/ha").
  const selectedYear =
    currentYear && (!years?.length || years.includes(currentYear))
      ? currentYear
      : years?.[years?.length - 1];
  const dataFiltered = data?.data?.filter(({ indicator }) => indicator !== 'total');
  const avgBiomassFiltered = data?.metadata?.avg_aboveground_biomass?.find(
    ({ year }) => year === selectedYear
  )?.value;

  const unit = data?.metadata?.units?.value;

  const colorKeys = getColorKeys(dataFiltered);
  const total = dataFiltered?.reduce((acc, d) => acc + d.value, 0);
  const ChartData = dataFiltered?.map((d) => ({
    label: d.indicator,
    value: total ? (d.value * 100) / total : 0,
    showValue: false,
    valueFormatted: `${numberFormat(total ? (d.value * 100) / total : 0)} %`,
    color: colorKeys[d.indicator],
  }));

  const config = {
    type: 'pie',
    data: ChartData,
    dataKey: 'value',
    chartBase: {
      pies: {
        value: 'biomass',
      },
    },
    tooltip: {
      content: (properties) => {
        return <Tooltip {...properties} payload={properties.payload?.[0]?.payload?.payload} />;
      },
    },
    legend: {
      title: 'Aboveground biomass density (t / ha)',
      items: ChartData,
    },
  };

  return {
    // null (not "NaN") when there is no mean for the year — the widget renders a fallback.
    mean: formatOrNull(avgBiomassFiltered),
    unit,
    year: selectedYear,
    noData,
    config,
    location,
    isFetching,
    isError,
    refetch,
  };
}

export function useSource(): SourceProps {
  // The year atom is only set once the widget renders; with the layer on and the
  // widget not mounted it is null, which requested `/null/{z}/{x}/{y}` tiles.
  const year = useAtomValue(BiomassYearSettings) ?? Math.max(...BIOMASS_YEARS);

  // TO - DO: update when client provides data for more years
  // const tiles = years.map<string>((year: number) => {
  //   return `https://mangrove_atlas.storage.googleapis.com/staging/tilesets/mangrove_aboveground_biomass-v3/${year}/{z}/{x}/{y}.png`;
  // });

  return {
    id: 'aboveground_biomass-source',
    type: 'raster',
    tiles: [
      `https://mangrove_atlas.storage.googleapis.com/staging/tilesets/mangrove_aboveground_biomass-v3/${year}/{z}/{x}/{y}.png`,
    ],
    minzoom: 0,
    maxzoom: 12,
    bounds: MANGROVE_RASTER_BOUNDS,
  };
}
export function useLayer({
  id,
  opacity,
  visibility = 'visible',
}: {
  id: LayerProps['id'];
  opacity?: number;
  visibility?: Visibility;
}): LayerProps {
  return {
    id,
    type: 'raster',
    source: 'aboveground_biomass-source',
    paint: {
      'raster-opacity': opacity,
    },
    layout: {
      visibility,
    },
  };
}
