import cn from '@/lib/classnames';
import { isFeatureEnabled } from '@/lib/feature-flags';

import InfoHiRes from '@/containers/datasets/contextual-layers/hi-res-extent/info.mdx';
import Info from '@/containers/datasets/contextual-layers/planet/info.mdx';
import Helper from '@/containers/help/helper';

import Basemaps from '@/components/contextual/basemaps';
import BasemapsContextualMapSettings from '@/components/contextual/contextual-basemaps';
import HighResolutionExtentBasemap from '@/components/contextual/hi-res-extent-basemap';
import MapDetails from '@/components/contextual/map-details';
import PreserveUnits from '@/components/preserve-units';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import BASEMAP_SETTINGS_SVG from '@/svgs/map/basemap-settings';
import INFO_SVG from '@/svgs/ui/info';

const BasemapSettings = () => {
  return (
    <Dialog modal={false}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger
            aria-label="Basemap settings"
            data-testid="basemap-settings-button"
            className={cn({
              'group shadow-control focus-visible:shadow-control-focus inline-flex h-12 w-12 cursor-pointer flex-col items-center justify-center rounded-full bg-white backdrop-blur-sm backdrop-filter hover:bg-gray-100 disabled:cursor-default disabled:bg-gray-50 disabled:outline-none': true,
            })}
          >
            <BASEMAP_SETTINGS_SVG
              className="group-disabled:fill-grey-75 h-4 w-4 group-hover:bg-gray-100"
              aria-hidden="true"
            />
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent className="bg-gray-600 px-2 text-white">Basemap settings</TooltipContent>
      </Tooltip>
      <DialogContent className="top-52">
        <div className="no-scrollbar space-y-6">
          <DialogTitle className="font-black/85 text-3xl leading-10 font-light">
            Basemap settings
          </DialogTitle>
          <Helper
            className={{
              button: 'top-4 left-77 z-20',
              tooltip: 'w-fit-content',
              container: 'space-y-2',
            }}
            tooltipPosition={{ top: -140, left: 0 }}
            message="use these buttons to switch between basemaps"
          >
            <div className="flex max-h-[80dvh] w-[min(490px,calc(100vw-3rem))] flex-col space-y-2 overflow-y-auto">
              <p className="text-xs font-bold tracking-[1px] uppercase">map style</p>
              <Basemaps />
            </div>
          </Helper>
          {isFeatureEnabled('map-details') && (
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[1px] uppercase">map details</p>
              <MapDetails />
            </div>
          )}
          <Helper
            className={{
              button: '-top-2 left-32 z-20',
              tooltip: 'w-fit-content',
              container: 'space-y-2',
            }}
            tooltipPosition={{ top: -80, left: 0 }}
            message="Chose between different planet imagery layers and dates"
          >
            <>
              <div className="flex items-center space-x-2">
                <p className="text-xs font-semibold tracking-[1px] uppercase">
                  <PreserveUnits>2020 high-resolution mangrove extent layer (10m)</PreserveUnits>
                </p>
                <Dialog>
                  <DialogTrigger
                    aria-label="2020 high-resolution mangrove extent layer (10m). info"
                    className="border-brand-800/20 text-brand-800 flex min-h-6 min-w-6 items-center justify-center rounded-full border-2"
                  >
                    <INFO_SVG className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />
                  </DialogTrigger>
                  <DialogContent className="w-screen md:mb-20 md:w-auto">
                    <DialogTitle className="sr-only">
                      2020 high-resolution mangrove extent layer (10m).
                    </DialogTitle>
                    <div className="no-scrollbar overflow-y-auto">
                      <InfoHiRes />
                    </div>
                    <DialogClose />
                  </DialogContent>
                </Dialog>
              </div>
            </>
            <HighResolutionExtentBasemap />
          </Helper>
          <Helper
            className={{
              button: '-top-2 left-32 z-20',
              tooltip: 'w-fit-content',
              container: 'space-y-2',
            }}
            tooltipPosition={{ top: -80, left: 0 }}
            message="Chose between different planet imagery layers and dates"
          >
            <>
              <div className="flex items-center space-x-2">
                <p className="text-xs font-semibold tracking-[1px] uppercase">planet imagery</p>
                <Dialog>
                  <DialogTrigger
                    aria-label="Planet imagery info"
                    className="border-brand-800/20 text-brand-800 flex min-h-6 min-w-6 items-center justify-center rounded-full border-2"
                  >
                    <INFO_SVG className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />
                  </DialogTrigger>
                  <DialogContent className="w-screen md:mb-20 md:w-auto">
                    <DialogTitle className="sr-only">Planet imagery</DialogTitle>
                    <div className="no-scrollbar overflow-y-auto">
                      <Info />
                    </div>
                    <DialogClose />
                  </DialogContent>
                </Dialog>
              </div>
            </>
            <BasemapsContextualMapSettings />
          </Helper>
        </div>
        <DialogClose />
      </DialogContent>
    </Dialog>
  );
};

export default BasemapSettings;
