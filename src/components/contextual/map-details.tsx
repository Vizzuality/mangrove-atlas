import cn from '@/lib/classnames';

import { useSyncAdminBoundaries, useSyncMapLabels, useSyncRoads } from '@/store/map-settings';

import * as CheckboxPrimitive from '@radix-ui/react-checkbox';

import CHECK_SVG from '@/svgs/ui/check';

type MapDetailOption = {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

/** Labels, admin boundaries and roads toggles in Basemap settings. */
const MapDetails = () => {
  const [labels, setLabels] = useSyncMapLabels();
  const [boundaries, setBoundaries] = useSyncAdminBoundaries();
  const [roads, setRoads] = useSyncRoads();

  const options: MapDetailOption[] = [
    {
      id: 'labels',
      label: 'Labels',
      checked: labels !== 'none',
      // Back to the basemap's default label colour when turned on again.
      onChange: (checked) => setLabels(checked ? null : 'none'),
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
          {/* Whole row is clickable: the label wraps the checkbox. */}
          <label
            htmlFor={`map-details-${id}`}
            className={cn('flex cursor-pointer items-center space-x-2', {
              'text-brand-800 font-semibold': checked,
            })}
          >
            {/* Figma "Selector.Checkbox": 12px, white, 0.5px black/85 border, 2px radius. */}
            <CheckboxPrimitive.Root
              id={`map-details-${id}`}
              data-testid={`map-details-${id}`}
              checked={checked}
              onCheckedChange={(value) => onChange(value === true)}
              className="inline-flex size-3 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border-[0.5px] border-black/85 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 data-[state=checked]:bg-black/85"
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
