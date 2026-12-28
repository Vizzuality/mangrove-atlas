import { trackEvent } from '@/lib/analytics/ga';

import { activeGuideAtom } from '@/store/guide';
import { useCommercialFisheriesIndicator } from '@/store/widgets/commercial-fisheries';
import { netChangeEndYear, netChangeStartYear } from '@/store/widgets/net-change';

import { useAtomValue } from 'jotai';

import { useMangroveHabitatExtent } from '@/containers/datasets/habitat-extent/hooks';
import { useMangroveNetChange } from '@/containers/datasets/net-change/hooks';
import { INFO } from '@/containers/datasets/registries';
import Helper from '@/containers/help/helper';

import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogClose,
  DialogTitle,
} from '@/components/ui/dialog';
import MarkdownText from '@/components/ui/markdown';

import INFO_SVG from '@/svgs/ui/info';

import { HELPER_POSITION } from './constants';

type DynamicInfoProps = { Info: React.FC<Record<string, unknown>> };

const toYearProps = (years?: number[]) => {
  const sorted = [...(years ?? [])].sort((a, b) => a - b);
  return { years: sorted, minYear: sorted[0], maxYear: sorted.at(-1) };
};

const HabitatExtentYearInfo = ({ Info }: DynamicInfoProps) => {
  const { data } = useMangroveHabitatExtent({});
  return <Info {...toYearProps(data?.years)} />;
};

const NetChangeYearInfo = ({ Info }: DynamicInfoProps) => {
  // Mirror useSources: params carry the selected range, but the query key omits
  // it, so this reads the same cached response regardless of the values.
  const startYear = useAtomValue(netChangeStartYear);
  const endYear = useAtomValue(netChangeEndYear);
  const { years } = useMangroveNetChange({ startYear, endYear });
  return <Info {...toYearProps(years)} />;
};

const CommercialFisheriesInfo = ({ Info }: DynamicInfoProps) => {
  const [indicator] = useCommercialFisheriesIndicator();
  return <Info indicator={indicator} />;
};

const DYNAMIC_INFO: Record<string, React.FC<DynamicInfoProps>> = {
  mangrove_habitat_extent: HabitatExtentYearInfo,
  mangrove_net_change: NetChangeYearInfo,
  mangrove_commercial_fisheries_production: CommercialFisheriesInfo,
};

export const InfoContent = ({ id }: { id: string }) => {
  const Info = INFO[id];
  const DynamicInfo = DYNAMIC_INFO[id];
  if (!Info) return null;
  return DynamicInfo ? <DynamicInfo Info={Info} /> : <Info />;
};

const Info = ({ id, content }) => {
  const Info = INFO[id];
  const isHelpGuideActive = useAtomValue(activeGuideAtom);
  if (!Info && !content) return null;

  // Google Analytics tracking
  const handleAnalytics = () => {
    trackEvent(`Widget Info - ${id}`, {
      category: 'Widget iteration',
      action: 'widget info',
      label: `Info for widget ${id}`,
    });
  };

  const decodedContent = typeof content === 'string' ? <MarkdownText content={content} /> : content;

  return (
    <Dialog onOpenChange={handleAnalytics}>
      <Helper
        className={{
          button: HELPER_POSITION,
          tooltip: 'w-fit-content max-w-100',
        }}
        tooltipPosition={{ top: -35, left: 0 }}
        message="Click to find background information about a widget or map layer, including an overview, date of publication, authors, license, and associated publications."
      >
        <DialogTrigger
          disabled={isHelpGuideActive}
          aria-label="Widget info"
          className="border-brand-800/20 text-brand-800 flex h-7.5 w-7.5 cursor-pointer items-center justify-center rounded-full border-2 fill-current text-sm"
        >
          <INFO_SVG className="text-brand-800 fill-current" aria-hidden="true" />
        </DialogTrigger>
      </Helper>
      <DialogContent className="w-screen md:mb-20 md:w-auto">
        <DialogTitle className="sr-only">Info</DialogTitle>
        <div className="no-scrollbar overflow-y-auto">
          {/* Supports external content or look by id for static info about widgets */}
          {id && <InfoContent id={id} />}
          {content && <>{decodedContent}</>}
        </div>
        <DialogClose />
      </DialogContent>
    </Dialog>
  );
};

export default Info;
