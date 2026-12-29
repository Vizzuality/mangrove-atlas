import { render, screen } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';

import MapDetails from '@/components/contextual/map-details';

const IDS = ['labels', 'country-boundaries', 'boundaries', 'roads'];

const renderWithParams = (searchParams = '') =>
  render(
    <NuqsTestingAdapter searchParams={searchParams}>
      <MapDetails />
    </NuqsTestingAdapter>
  );

const expectState = (id: string, state: 'checked' | 'unchecked') =>
  expect(screen.getByTestId(`map-details-${id}`)).toHaveAttribute('data-state', state);

describe('MapDetails', () => {
  it('has only GMW country boundaries on by default', () => {
    renderWithParams();

    expectState('country-boundaries', 'checked');
    ['labels', 'boundaries', 'roads'].forEach((id) => expectState(id, 'unchecked'));
  });

  it('reads the toggles from the URL', () => {
    renderWithParams('?labels=true&country-boundaries=false&boundaries=true&roads=true');

    expectState('country-boundaries', 'unchecked');
    ['labels', 'boundaries', 'roads'].forEach((id) => expectState(id, 'checked'));
  });

  it('renders every option', () => {
    renderWithParams();

    IDS.forEach((id) => expect(screen.getByTestId(`map-details-${id}`)).toBeInTheDocument());
  });
});
