import type { GroupedData } from './types';

type IndicatorInfo = { title: string; overview: string; dataUrl?: string };

const MODEL_DRIVERS =
  'Mangrove area, sea surface salinity, sea surface temperature, tidal amplitude, mangrove edge, change in extent, net primary productivity, sampling method, and mangrove geomorphic type were identified as key variables';

const SCALE_CAVEAT =
  'Differences in the total number of species modelled mean that the maps should not be used for very large (inter-continental) scale comparisons, but can be used to explain patterns between regions.';

const WEST_AFRICA =
  'Predictions are not available for West and Central Africa due to a lack of field data from that region.';

export const INDICATOR_INFO: Record<GroupedData['indicator'], IndicatorInfo> = {
  finfish: {
    title: 'Mangrove Finfish Enhancement',
    overview: `This map displays the modelled density of commercially important finfish species due to the presence of mangrove ecosystems. The model was fit using expert-identified drivers of mangrove fish and invertebrate density and data from published field studies from around the world. ${MODEL_DRIVERS} determining fish density. A model was created for 29 species of finfish determined to be both mangrove-affiliated and commercially important. Estimates of density are displayed in units of individuals per 100 m² (10 m × 10 m) and refer to juvenile and young-of-year fish. ${SCALE_CAVEAT} ${WEST_AFRICA}`,
  },
  crab: {
    title: 'Mangrove Crab Enhancement',
    overview: `This map displays the modelled density of commercially important crab species due to the presence of mangrove ecosystems. The model was fitted using expert-identified drivers of mangrove fish and invertebrate density and data from published field studies from around the world. ${MODEL_DRIVERS} for determining density. A model was created for four species of crab determined to be both mangrove-affiliated and commercially important. Estimates of density are displayed in units of individuals per 100 m² (10 m × 10 m) and refer to juvenile and resident crabs. ${SCALE_CAVEAT} ${WEST_AFRICA}`,
  },
  shrimp: {
    title: 'Mangrove Prawn Enhancement',
    overview: `This map displays the modelled density of commercially important prawn species due to the presence of mangrove ecosystems. The model was fit using expert-identified drivers of mangrove fish and invertebrate density and data from published field studies from around the world. ${MODEL_DRIVERS} determining density. A model was created for three species of prawn determined to be both mangrove-affiliated and commercially important. Estimates of density are displayed in units of individuals per 100 m² (10 m × 10 m) and refer to juvenile and resident prawn. Predictions are only available for the Indian Ocean, Red Sea, and Western Pacific due to a lack of field data from other regions.`,
  },
  bivalve: {
    title: 'Mangrove Bivalve Enhancement',
    overview: `This map displays the modelled density of a commercially important bivalve species due to the presence of mangrove ecosystems. The model was fit using expert-identified drivers of mangrove fish and invertebrate density and data from published field studies from around the world. ${MODEL_DRIVERS} determining density. A model was created for one species of bivalve determined to be both mangrove-affiliated and commercially important. Estimates of density are displayed in units of individuals per 100 m² (10 m × 10 m) and refer to juvenile and resident bivalve. Although bivalves are important fishery targets in most mangrove areas, a lack of field data from other regions prevented any further modelling.`,
    dataUrl: 'https://doi.org/10.5281/zenodo.14965669',
  },
};

export const indicatorInfo = (indicator?: GroupedData['indicator']) =>
  INDICATOR_INFO[indicator ?? 'finfish'] ?? INDICATOR_INFO.finfish;
