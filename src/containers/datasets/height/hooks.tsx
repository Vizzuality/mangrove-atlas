import { useMemo } from 'react';

import type { LayerProps, SourceProps } from 'react-map-gl';

import { formatOrNull, numberFormat } from '@/lib/format';

import { analysisAtom } from '@/store/analysis';
import { drawingToolAtom, drawingUploadToolAtom } from '@/store/drawing-tool';

import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { useAtomValue } from 'jotai';

import type { AnalysisResponse } from 'hooks/analysis';
import { useSyncLocation } from 'hooks/use-sync-location';

import { MANGROVE_RASTER_BOUNDS } from '@/containers/datasets/constants';
import { useLocation } from '@/containers/datasets/locations/hooks';

import { Visibility } from '@/types/layers';
import { env } from 'env.mjs';
import type { UseParamsOptions } from 'types/widget';

import API, { AnalysisAPI } from 'services/api';

import Tooltip from './tooltip';
import type { ColorKeysTypes, Data, DataResponse } from './types';

export const widgetSlug = 'tree-height';

const COLORS = ['#C9BB42', '#8BA205', '#428710', '#0A6624', '#103C1F'];

// TEMP FIX (GMW-1266): the API returns the 20-65 m bucket with `indicator: null` (its value is
// still valid), and the chart helpers crash on the null name, taking the whole app down. Fill in
// the missing name until the data is fixed, then remove this.
const MISSING_INDICATOR = '20-65';

export const fillMissingIndicator = <T extends { data?: Data[] }>(response?: T): T =>
  response?.data
    ? {
        ...response,
        data: response.data.map((d) => (d.indicator ? d : { ...d, indicator: MISSING_INDICATOR })),
      }
    : response;

export const getColorKeys = (data: Data[]) =>
  data?.reduce((acc, d, i) => {
    return {
      ...acc,
      [d.indicator]: COLORS[i],
    };
  }, {} satisfies ColorKeysTypes);

export const getData = (data: Data[], unit, COLORS_BY_INDICATOR: ColorKeysTypes) => {
  if (!data || !data?.length) return null;
  const barsValues = data?.map(({ value }) => value);
  const total = barsValues.reduce((previous, current) => current + previous);
  return [
    data?.reduce((acc, d) => {
      const percentage = total ? (d.value / total) * 100 : 0;
      return {
        ...acc,
        year: d.year,
        [`${d.indicator} ${unit}`]: numberFormat(percentage),
        label: d.indicator,
        color: COLORS_BY_INDICATOR[d.indicator],
      };
    }, {}),
  ];
};

export const getBars = (data: Data[], COLORS_BY_INDICATOR: ColorKeysTypes) =>
  data?.reduce(
    (acc, d) => ({
      ...acc,
      [`${d.indicator} m`]: {
        stackId: 'bar',
        barSize: 60,
        fill: COLORS_BY_INDICATOR[d.indicator],
        stroke: COLORS_BY_INDICATOR[d.indicator],
        isAnimationActive: false,
        indicator: Number(d.indicator.replace('-', '')),
      },
    }),
    {}
  );

// widget data
export function useMangroveHeight(
  params?: UseParamsOptions,
  queryOptions?: Omit<UseQueryOptions<DataResponse>, 'queryKey' | 'queryFn'>
) {
  const { type: locationType, id } = useSyncLocation();
  const { data: { name: location, id: currentLocation, location_id } = {} } = useLocation(
    id,
    locationType
  );
  const { customGeojson } = useAtomValue(drawingToolAtom);
  const { uploadedGeojson } = useAtomValue(drawingUploadToolAtom);
  const { enabled: isAnalysisEnabled } = useAtomValue(analysisAtom);
  const geojson = useMemo(() => customGeojson || uploadedGeojson, [customGeojson, uploadedGeojson]);

  const fetchMangroveHeight = ({ signal }: { signal?: AbortSignal }) => {
    if (isAnalysisEnabled) {
      return AnalysisAPI.request<AnalysisResponse<DataResponse> | AxiosError>({
        method: 'post',
        url: `/${env.NEXT_PUBLIC_ANALYSIS_API_PATH}`,
        data: {
          geometry: geojson,
        },
        params: {
          'widgets[]': 'mangrove_height',
        },
        signal,
      }).then(({ data }) => fillMissingIndicator(data['mangrove_height']));
    }

    return API.request({
      method: 'GET',
      url: '/widgets/tree_height',
      params: {
        ...(!!location_id && location_id !== 'worldwide' && { location_id: currentLocation }),
        ...params,
      },
      ...queryOptions,
    }).then((response: AxiosResponse<DataResponse>) => fillMissingIndicator(response.data));
  };

  const query = useQuery({
    queryKey: [widgetSlug, params, geojson, location_id],
    queryFn: fetchMangroveHeight,
    placeholderData: {
      data: [],
      metadata: {
        year: [],
        avg_height: null,
        units: null,
      },
    },
    ...queryOptions,
    // GMW-1067: skip fetching in the reset transition — analysis just disabled while the
    // URL is still /custom-area (would GET ?location_id=custom-area → 400), or analysis
    // enabled with no geometry yet (would POST a null geometry → 400).
    enabled:
      (isAnalysisEnabled ? !!geojson : location_id !== 'custom-area') &&
      (queryOptions?.enabled ?? true),
  });

  const { data, isFetched, isError } = query;
  // A failed request also counts as "fetched" (with the empty placeholder data); keep it
  // out of noData so the widget shows the error state instead.
  const noData = !isError && isFetched && !data?.data?.length;

  const mean = data?.metadata?.avg_height?.[0]?.value;
  const unit = data?.metadata?.units?.value;
  const years = data?.metadata?.year || [];
  // Math.max() of an empty list is -Infinity (placeholder / cancelled analysis).
  const year = years.length ? Math.max(...years) : null;
  const COLORS_BY_INDICATOR = useMemo(() => getColorKeys(data?.data), [data?.data]);

  const chartData = useMemo(
    () => getData(data?.data, unit, COLORS_BY_INDICATOR),
    [data?.data, unit, COLORS_BY_INDICATOR]
  );

  const bars = useMemo(
    () => getBars(data?.data, COLORS_BY_INDICATOR),
    [data?.data, COLORS_BY_INDICATOR]
  );
  const legendData = useMemo(
    () =>
      data?.data?.map((d) => {
        return {
          label: d.indicator,
          color: COLORS_BY_INDICATOR[d.indicator],
        };
      }),
    [data?.data, COLORS_BY_INDICATOR]
  );

  const TooltipData = {
    content: (properties) => <Tooltip {...properties} payload={properties.payload} />,
  };
  const dataMin = years.length ? Math.min(...years) : undefined;
  const dataMax = year ?? undefined;
  const config = {
    chartBase: {
      type: 'bar',
      bars: bars,
    },
    margin: {
      top: 40,
      bottom: 0,
      left: 0,
      right: 0,
    },
    data: chartData,
    xKey: 'year',
    xAxis: {
      tick: {
        fontSize: 12,
        lineHeight: 20,
        fill: 'rgba(0, 0, 0, 0.54)',
      },
      ticks: years,
      domain: [dataMin, dataMax],
    },
    yAxis: {
      tick: {
        fontSize: 12,
        fill: 'rgba(0,0,0,0.54)',
      },
      tickNumber: 5,
      width: 30,
      interval: 0,
      orientation: 'right',
      label: {
        value: '%',
        position: 'top',
        offset: 25,
        fontSize: 12,
      },
    },
    tooltip: TooltipData,
    cartesianGrid: {
      vertical: false,
      strokeDasharray: '5 15',
    },
  };

  return {
    ...query,
    // null (not "NaN") when there is no mean — the widget renders a fallback.
    mean: formatOrNull(mean),
    location,
    unit,
    year,
    legend: legendData,
    config,
    noData,
  };
}

// One year per source: mapbox treats multiple `tiles` URLs as mirrors of the
// same tileset and picks one at random per tile, which mixed years together.
export function useSource(year: number): SourceProps {
  const tiles = [
    `https://mangrove_atlas.storage.googleapis.com/staging/tilesets/mangrove_canopy_height-v3/${year}/{z}/{x}/{y}.png`,
  ];

  return {
    id: 'mangrove_canopy_height-v3-source',
    type: 'raster',
    tiles,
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
    source: 'mangrove_height-source',
    paint: {
      'raster-opacity': opacity,
    },
    layout: {
      visibility,
    },
  };
}
