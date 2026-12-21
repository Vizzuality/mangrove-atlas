export type BasemapId = 'light' | 'dark' | 'satellite';

type BasemapTypes = {
  id: BasemapId;
  type: 'basemap';
  name: string;
  url: string;
};

const BASEMAPS = [
  {
    id: 'light',
    type: 'basemap',
    name: 'Light',
    url: 'mapbox://styles/globalmangrovewatch/cm1ewp61n02i501pibyqigiq3',
  },
  {
    id: 'dark',
    type: 'basemap',
    name: 'Dark',
    url: 'mapbox://styles/globalmangrovewatch/cmbjdd74l00mh01qwdtpk2ltg',
  },
  {
    id: 'satellite',
    type: 'basemap',
    name: 'Satellite',
    url: 'mapbox://styles/globalmangrovewatch/cm8fuzedu00yp01qzeb914gdo',
  },
] satisfies BasemapTypes[];

export default BASEMAPS;
