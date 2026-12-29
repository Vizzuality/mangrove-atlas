import cn from '@/lib/classnames';

import {
  useSyncAdminBoundaries,
  useSyncCountryBoundaries,
  useSyncMapLabels,
  useSyncRoads,
} from '@/store/map-settings';

import * as CheckboxPrimitive from '@radix-ui/react-checkbox';

import CHECK_SVG from '@/svgs/ui/check';

type MapDetailOption = {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

const MapDetails = () => {
  const [labels, setLabels] = useSyncMapLabels();
  const [countryBoundaries, setCountryBoundaries] = useSyncCountryBoundaries();
  const [boundaries, setBoundaries] = useSyncAdminBoundaries();
  const [roads, setRoads] = useSyncRoads();

  const options: MapDetailOption[] = [
    {
      id: 'labels',
      label: 'Labels',
      checked: labels,
      onChange: (checked) => setLabels(checked),
    },
    {
      id: 'country-boundaries',
      label: 'GMW country boundaries',
      checked: countryBoundaries,
      onChange: (checked) => setCountryBoundaries(checked),
    },
    {
      id: 'boundaries',
      label: 'Administrative boundaries',
      checked: boundaries,
      onChange: (checked) => setBoundaries(checked),
    },
    {
      id: 'roads',
      label: 'Roads',
      checked: roads,
      onChange: (checked) => setRoads(checked),
    },
  ];

  return (
    <ul className="space-y-2 text-sm leading-none text-black/85">
      {options.map(({ id, label, checked, onChange }) => (
        <li key={id}>
          <label
            htmlFor={`map-details-${id}`}
            className={cn('flex cursor-pointer items-center space-x-2', {
              'text-brand-800 font-semibold': checked,
            })}
          >
            <CheckboxPrimitive.Root
              id={`map-details-${id}`}
              data-testid={`map-details-${id}`}
              checked={checked}
              onCheckedChange={(value) => onChange(value === true)}
              className="data-[state=checked]:bg-brand-800 data-[state=checked]:border-brand-800 inline-flex size-3 shrink-0 cursor-pointer items-center justify-center rounded-xs border-[0.5px] border-black/85 bg-white focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <CheckboxPrimitive.Indicator className="flex size-2 items-center justify-center text-white">
                <CHECK_SVG className="size-full fill-current" aria-hidden="true" />
              </CheckboxPrimitive.Indicator>
            </CheckboxPrimitive.Root>
            <span>{label}</span>
          </label>
        </li>
      ))}
    </ul>
  );
};

export default MapDetails;
