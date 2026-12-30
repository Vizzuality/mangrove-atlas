import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

import { trackEvent } from '@/lib/analytics/ga';
import cn from '@/lib/classnames';

import { SpeciesLocationState } from '@/store/widgets/species-location';

import type { PrimitiveAtom } from 'jotai';
import { useAtom } from 'jotai';

import { useSyncLocation } from 'hooks/use-sync-location';

import { useLocation } from '@/containers/datasets/locations/hooks';
import { useIsLayerActive } from '@/containers/widget/selector';
import NoData from '@/containers/widgets/no-data';

import Loading from '@/components/ui/loading';
import { WIDGET_CARD_WRAPPER_STYLE, WIDGET_SENTENCE_STYLE } from '@/styles/widgets';

import { useMangroveSpeciesLocation } from './hooks';
import type { DataResponse, Specie } from './types';

const SpeciesLocation = () => {
  const { type: locationType, id } = useSyncLocation();
  const { data: { name: location } = {} } = useLocation(id, locationType);
  const [specieSelected, setSpecie] = useAtom(
    SpeciesLocationState as unknown as PrimitiveAtom<DataResponse['data'][number] | null>
  );

  const {
    data: species,
    isLoading,
    isFetched,
    isPlaceholderData,
  } = useMangroveSpeciesLocation<Specie[]>({
    select: ({ data }: DataResponse) => data,
  });
  const isLayerActive = useIsLayerActive('mangrove_species_location');

  const specieOptions = useMemo(
    () =>
      species?.map(({ scientific_name }) => ({
        label: scientific_name,
        value: scientific_name,
      })),
    [species]
  );

  const onSelectSpecies = useCallback(
    (specieName: string) => {
      const specie = species.find(({ scientific_name }) => scientific_name === specieName);
      if (specie) setSpecie(specie);
      // Google Analytics tracking
      trackEvent('Widget iteration - species location - select specie', {
        category: 'Widget iteration',
        action: 'Select',
        label: `Widget iteration - species location - select specie ${specie?.scientific_name}`,
        value: specie?.scientific_name,
      });
    },
    [species, setSpecie]
  );

  const [search, setSearch] = useState('');
  const radioName = useId();

  const filteredOptions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return specieOptions;
    return specieOptions?.filter(({ label }) => label.toLowerCase().includes(query));
  }, [specieOptions, search]);

  const totalLocations = useMemo(() => specieSelected?.location_ids?.length || 0, [specieSelected]);

  // Show the top/bottom fade overlays only when there is scrollable content in that direction.
  const listRef = useRef<HTMLDivElement>(null);
  const [fade, setFade] = useState({ top: false, bottom: false });

  const updateFade = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    setFade({
      top: scrollTop > 0,
      bottom: Math.ceil(scrollTop + clientHeight) < scrollHeight,
    });
  }, []);

  useEffect(() => {
    updateFade();
  }, [updateFade, filteredOptions]);

  if (isFetched && !species?.length) return <NoData />;

  return (
    <div className={WIDGET_CARD_WRAPPER_STYLE}>
      <Loading
        visible={(isPlaceholderData || isLoading) && !isFetched}
        iconClassName="flex w-10 h-10 m-auto my-10"
      />
      {isFetched && !isLoading && (
        <>
          {specieSelected ? (
            <p className={`${WIDGET_SENTENCE_STYLE}, pb-4`}>
              <span className="font-bold">{specieSelected.scientific_name}</span> is located in{' '}
              <span className="font-bold">{totalLocations}</span> countries.
            </p>
          ) : (
            <p className="pb-4 text-lg font-light text-black/85">
              Select one species from the list below to see where it&apos;s located.{' '}
            </p>
          )}

          {isLayerActive && specieSelected && (
            <div className="mb-8 flex items-center space-x-2">
              <div className="border-brand-800 my-0.5 mr-2.5 h-4 w-2 rounded-md border bg-[url(/images/species-location/small-pattern.svg)] bg-center text-sm" />
              <span className="text-sm font-bold text-black/85">
                Countries where the species is located
              </span>
            </div>
          )}

          <div className="border-brand-400 border-opacity-50 h-1 border-b border-dashed" />
          {location !== 'worldwide' && (
            <p>
              Species list is filtered by <span className="font-bold">{location}</span>
            </p>
          )}
          <div className="w-full pt-6">
            <div className="flex items-center p-0.5">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search species..."
                aria-label="Search species"
                className="border-brand-400 focus:border-brand-800 flex h-11 w-full rounded-md border-2 bg-transparent py-3 text-2xl placeholder:text-2xl placeholder:text-black/60 focus:ring-0"
              />
            </div>
          </div>
          {/* Fades live on a non-scrolling wrapper so they stay pinned while the list scrolls. */}
          <div
            className={cn('relative mt-2', {
              'before:content before:pointer-events-none before:absolute before:top-0 before:right-4 before:left-0 before:z-10 before:h-5 before:w-full before:bg-linear-to-b before:from-white':
                fade.top,
              'after:content after:pointer-events-none after:absolute after:bottom-2 after:left-0 after:z-10 after:h-5 after:w-full after:bg-linear-to-t after:from-white':
                fade.bottom,
            })}
          >
            {/* Native radios instead of cmdk: cmdk auto-selects the first item on mount and calls
                scrollIntoView, which scrolled the whole dashboard down. */}
            <div
              ref={listRef}
              onScroll={updateFade}
              className="mb-2 max-h-[170px] overflow-y-auto pt-2.5 pb-2"
            >
              {filteredOptions?.length ? (
                <fieldset className="p-1">
                  <legend className="sr-only">Species</legend>
                  {filteredOptions.map((specie) => {
                    const isSelected = specieSelected?.scientific_name === specie.value;
                    return (
                      <label
                        key={specie.value}
                        className="hover:bg-brand-100 flex cursor-pointer items-center gap-2.5 rounded-sm px-2 py-1"
                      >
                        <input
                          type="radio"
                          name={radioName}
                          value={specie.value}
                          checked={isSelected}
                          onChange={() => onSelectSpecies(specie.value)}
                          className="peer sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className="border-grey-400 peer-checked:border-brand-800 peer-focus-visible:outline-brand-800 flex size-5 shrink-0 items-center justify-center rounded-full border bg-white peer-checked:border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2"
                        >
                          {isSelected && <span className="bg-brand-800 size-2.5 rounded-full" />}
                        </span>
                        <span className="text-sm leading-5 text-black/85">{specie.label}</span>
                      </label>
                    );
                  })}
                </fieldset>
              ) : (
                <p role="status" className="py-6 text-center text-sm">
                  No results found.
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SpeciesLocation;
