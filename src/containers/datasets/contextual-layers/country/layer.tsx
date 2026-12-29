import { useEffect } from 'react';

import { Source, Layer } from 'react-map-gl';

import { LayerProps } from 'types/layers';

import { useLayers, useSource } from './hooks';

type CountryBoundariesLayerProps = LayerProps & { visible?: boolean };

const MangrovesCountryBoundariesLayer = ({
  beforeId,
  id,
  onAdd,
  onRemove,
  visible = true,
}: CountryBoundariesLayerProps) => {
  const SOURCE = useSource();
  const LAYERS = useLayers({ id, visible });

  useEffect(() => {
    const ids = LAYERS.map((layer) => layer.id);
    onAdd(ids);
    return () => onRemove(ids);
  }, [onAdd, onRemove]);

  if (!SOURCE || !LAYERS) return null;

  return (
    <Source {...SOURCE}>
      {LAYERS.map((LAYER) => (
        <Layer key={LAYER.id} {...LAYER} beforeId={beforeId} />
      ))}
    </Source>
  );
};

export default MangrovesCountryBoundariesLayer;
