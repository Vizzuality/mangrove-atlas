import { render, screen } from '@testing-library/react';

import { Command, CommandGroup, CommandItem, CommandList } from '@/components/ui/command';

// cmdk observes the list size and scrolls the selected item into view; jsdom has neither API.
const originalScrollIntoView = Element.prototype.scrollIntoView;

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
});

afterAll(() => {
  vi.unstubAllGlobals();
  Element.prototype.scrollIntoView = originalScrollIntoView;
});

describe('CommandGroup', () => {
  // tailwind-merge keeps the `overflow-hidden` shorthand next to `overflow-y-auto`; Tailwind emits
  // `overflow-y` after `overflow`, so the list scrolls vertically and stays clipped horizontally.
  it('keeps the consumer overflow and padding classes', () => {
    render(
      <Command>
        <CommandList>
          <CommandGroup data-testid="group" className="max-h-[170px] overflow-y-auto py-2">
            <CommandItem value="a">a</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    );

    const group = screen.getByTestId('group');
    expect(group).toHaveClass('overflow-y-auto', 'py-2', 'max-h-[170px]');
  });

  it('keeps the default overflow when no override is given', () => {
    render(
      <Command>
        <CommandList>
          <CommandGroup data-testid="group">
            <CommandItem value="a">a</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    );

    expect(screen.getByTestId('group')).toHaveClass('overflow-hidden', 'p-1');
  });
});
