import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'jotai';

import SpeciesLocation from '@/containers/datasets/species-location/widget';

const SPECIES = [
  { scientific_name: 'Avicennia marina', location_ids: ['a', 'b'] },
  { scientific_name: 'Rhizophora mangle', location_ids: ['c'] },
  { scientific_name: 'Rhizophora racemosa', location_ids: [] },
];

vi.mock('hooks/use-sync-location', () => ({
  useSyncLocation: () => ({ type: 'worldwide', id: 'worldwide' }),
}));

vi.mock('@/containers/datasets/locations/hooks', () => ({
  useLocation: () => ({ data: { name: 'the world' } }),
}));

vi.mock('@/containers/widget/selector', () => ({
  useIsLayerActive: () => false,
}));

vi.mock('@/containers/datasets/species-location/hooks', () => ({
  useMangroveSpeciesLocation: () => ({
    data: SPECIES,
    isLoading: false,
    isFetched: true,
    isPlaceholderData: false,
  }),
}));

vi.mock('@/lib/analytics/ga', () => ({ trackEvent: vi.fn() }));

const renderWidget = () =>
  render(
    <Provider>
      <SpeciesLocation />
    </Provider>
  );

describe('SpeciesLocation widget', () => {
  // Regression: cmdk auto-selected the first item on mount and scrolled every ancestor,
  // so the dashboard opened scrolled down to this widget.
  it('does not scroll anything into view on mount', () => {
    const scrollIntoView = vi.fn();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;

    renderWidget();

    expect(scrollIntoView).not.toHaveBeenCalled();
    Element.prototype.scrollIntoView = original;
  });

  it('lists species as an unselected radio group', () => {
    renderWidget();

    const group = screen.getByRole('group', { name: 'Species' });
    expect(group).toBeInTheDocument();
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(3);
    radios.forEach((radio) => expect(radio).not.toBeChecked());
  });

  it('filters species by case-insensitive substring', () => {
    renderWidget();

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search species' }), {
      target: { value: 'RHIZO' },
    });

    expect(screen.getAllByRole('radio').map((r) => (r as HTMLInputElement).value)).toEqual([
      'Rhizophora mangle',
      'Rhizophora racemosa',
    ]);
  });

  it('shows an empty state when nothing matches', () => {
    renderWidget();

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzz' } });

    expect(screen.queryAllByRole('radio')).toHaveLength(0);
    expect(screen.getByRole('status')).toHaveTextContent('No results found.');
  });

  it('selects a species and shows its country count', () => {
    renderWidget();

    fireEvent.click(screen.getByRole('radio', { name: 'Avicennia marina' }));

    expect(screen.getByRole('radio', { name: 'Avicennia marina' })).toBeChecked();
    expect(screen.getByText(/is located in/)).toHaveTextContent(
      'Avicennia marina is located in 2 countries.'
    );
  });
});
