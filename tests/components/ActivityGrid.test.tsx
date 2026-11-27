import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ActivityGrid } from '../../src/components/ActivityGrid';

describe('ActivityGrid Component', () => {
  const sampleData = [
    { date: '2026-05-10', count: 5 },
    { date: '2026-05-11', count: 12 },
  ];

  it('renders without crashing and mounts the grid container', () => {
    render(
      <ActivityGrid
        data={sampleData}
        startDate="2026-05-01"
        endDate="2026-05-31"
      />
    );

    const grid = screen.getByTestId('activity-grid');
    expect(grid).toBeInTheDocument();
  });

  it('renders cells with proper ARIA gridcell roles and labels', () => {
    render(
      <ActivityGrid
        data={sampleData}
        startDate="2026-05-01"
        endDate="2026-05-31"
      />
    );

    const cell = screen.getByLabelText('5 activities on 2026-05-10');
    expect(cell).toBeInTheDocument();
    expect(cell).toHaveAttribute('data-count', '5');
    expect(cell).toHaveAttribute('role', 'gridcell');
  });

  it('invokes onCellClick when a cell is clicked', () => {
    const handleClick = vi.fn();

    render(
      <ActivityGrid
        data={sampleData}
        startDate="2026-05-01"
        endDate="2026-05-31"
        onCellClick={handleClick}
      />
    );

    const cell = screen.getByLabelText('5 activities on 2026-05-10');
    fireEvent.click(cell);

    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(handleClick.mock.calls[0][0].date).toBe('2026-05-10');
    expect(handleClick.mock.calls[0][0].count).toBe(5);
  });

  it('displays tooltip on cell hover and removes on leave', () => {
    render(
      <ActivityGrid
        data={sampleData}
        startDate="2026-05-01"
        endDate="2026-05-31"
        showTooltips={true}
      />
    );

    const cell = screen.getByLabelText('5 activities on 2026-05-10');
    fireEvent.mouseEnter(cell);

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toBeInTheDocument();
    expect(tooltip).toHaveTextContent('5 activities on 2026-05-10');

    fireEvent.mouseLeave(cell);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('applies custom dimensions via CSS custom variables', () => {
    const { container } = render(
      <ActivityGrid
        cellSize={16}
        cellGap={4}
        cellRadius={3}
      />
    );

    const root = container.querySelector('.rag-container');
    expect(root).toHaveStyle({
      '--activity-cell-size': '16px',
      '--activity-cell-gap': '4px',
      '--activity-cell-radius': '3px',
    });
  });

  it('renders custom colorPalette overrides via CSS variables', () => {
    const customPalette: [string, string, string, string, string] = [
      '#111111',
      '#222222',
      '#333333',
      '#444444',
      '#555555',
    ];

    const { container } = render(
      <ActivityGrid
        colorPalette={customPalette}
      />
    );

    const root = container.querySelector('.rag-container');
    expect(root).toHaveStyle({
      '--activity-level-0': '#111111',
      '--activity-level-4': '#555555',
    });
  });

  it('renders with standard CSS class names for easy developer overrides', () => {
    const { container } = render(
      <ActivityGrid
        className="my-custom-grid"
      />
    );

    const root = container.querySelector('.rag-container');
    expect(root).toHaveClass('my-custom-grid');
  });

  describe('Accessibility & Keyboard Navigation (Phase 2)', () => {
    it('enforces valid ARIA hierarchy: exactly 7 weekday rows with gridcells matching generated weeks', () => {
      const { container } = render(
        <ActivityGrid
          startDate="2026-01-01"
          endDate="2026-01-14"
        />
      );

      const grid = container.querySelector('.rag-matrix');
      expect(grid).toHaveAttribute('role', 'grid');
      expect(grid).toHaveAttribute('aria-readonly', 'true');
      expect(grid).toHaveAttribute('aria-label', 'Activity calendar');

      // Must have EXACTLY 7 weekday rows
      const rows = grid?.querySelectorAll('.rag-matrix-row');
      expect(rows?.length).toBe(7);

      // Each row must contain the generated number of weeks (3 weeks for Jan 1-14)
      rows?.forEach((row) => {
        expect(row).toHaveAttribute('role', 'row');
        const cells = Array.from(row.children);
        expect(cells.length).toBe(3); // 3 weeks generated
        cells.forEach((cell) => {
          expect(cell).toHaveAttribute('role', 'gridcell');
        });
      });
    });

    it('implements roving tabindex with exactly one tab stop (tabIndex=0) across the entire grid', () => {
      const { container } = render(
        <ActivityGrid
          startDate="2026-05-01"
          endDate="2026-05-31"
        />
      );

      // Query all elements with tabindex="0" inside the grid
      const tabStops = container.querySelectorAll('.rag-matrix [tabindex="0"]');
      expect(tabStops.length).toBe(1);

      // The single tab stop is an active in-range cell
      const activeCell = tabStops[0];
      expect(activeCell).toHaveAttribute('data-date', '2026-05-01');
      expect(activeCell).toHaveAttribute('role', 'gridcell');

      // Padding cells and all other active cells must have tabindex="-1"
      const nonTabStops = container.querySelectorAll('.rag-matrix [tabindex="-1"]');
      expect(nonTabStops.length).toBeGreaterThan(0);
    });

    it('navigates with arrow keys in all 4 visual directions (Right, Left, Down, Up)', () => {
      render(
        <ActivityGrid
          startDate="2026-05-01"
          endDate="2026-05-31"
        />
      );

      // Initial active cell is 2026-05-01 (Friday)
      const initialCell = screen.getByLabelText(/on 2026-05-01/);
      expect(initialCell).toHaveAttribute('tabIndex', '0');

      // 1. Move Down to Saturday 2026-05-02 (+1 weekday in same week column)
      fireEvent.keyDown(initialCell, { key: 'ArrowDown' });
      const nextDayCell = screen.getByLabelText(/on 2026-05-02/);
      expect(nextDayCell).toHaveAttribute('tabIndex', '0');
      expect(initialCell).toHaveAttribute('tabIndex', '-1');

      // 2. Move Up back to Friday 2026-05-01 (-1 weekday in same week column)
      fireEvent.keyDown(nextDayCell, { key: 'ArrowUp' });
      expect(initialCell).toHaveAttribute('tabIndex', '0');
      expect(nextDayCell).toHaveAttribute('tabIndex', '-1');

      // 3. Move Right to next week Friday 2026-05-08 (+1 week column)
      fireEvent.keyDown(initialCell, { key: 'ArrowRight' });
      const nextWeekCell = screen.getByLabelText(/on 2026-05-08/);
      expect(nextWeekCell).toHaveAttribute('tabIndex', '0');
      expect(initialCell).toHaveAttribute('tabIndex', '-1');

      // 4. Move Left back to Friday 2026-05-01 (-1 week column)
      fireEvent.keyDown(nextWeekCell, { key: 'ArrowLeft' });
      expect(initialCell).toHaveAttribute('tabIndex', '0');
      expect(nextWeekCell).toHaveAttribute('tabIndex', '-1');
    });

    it('supports Home and End row navigation, and Ctrl+Home/Ctrl+End grid boundaries', () => {
      render(
        <ActivityGrid
          startDate="2026-05-01"
          endDate="2026-05-31"
        />
      );

      // Start on a middle Friday (2026-05-15)
      const midFriday = screen.getByLabelText(/on 2026-05-15/);
      fireEvent.click(midFriday);
      expect(midFriday).toHaveAttribute('tabIndex', '0');

      // End: moves to the last in-range Friday in this row (2026-05-29)
      fireEvent.keyDown(midFriday, { key: 'End' });
      const lastFriday = screen.getByLabelText(/on 2026-05-29/);
      expect(lastFriday).toHaveAttribute('tabIndex', '0');

      // Home: moves to the first in-range Friday in this row (2026-05-01)
      fireEvent.keyDown(lastFriday, { key: 'Home' });
      const firstFriday = screen.getByLabelText(/on 2026-05-01/);
      expect(firstFriday).toHaveAttribute('tabIndex', '0');

      // Ctrl + End: moves to the very last in-range day of the entire calendar (2026-05-31, Sunday)
      fireEvent.keyDown(firstFriday, { key: 'End', ctrlKey: true });
      const lastDay = screen.getByLabelText(/on 2026-05-31/);
      expect(lastDay).toHaveAttribute('tabIndex', '0');

      // Ctrl + Home: moves to the very first in-range day of the entire calendar (2026-05-01)
      fireEvent.keyDown(lastDay, { key: 'Home', ctrlKey: true });
      expect(firstFriday).toHaveAttribute('tabIndex', '0');
    });

    it('activates cell on Enter and Space via native button behavior, invoking callback exactly once with genuine MouseEvent', async () => {
      const user = userEvent.setup();
      const handleClick = vi.fn();
      render(
        <ActivityGrid
          startDate="2026-05-01"
          endDate="2026-05-31"
          onCellClick={handleClick}
        />
      );

      const cell = screen.getByLabelText(/on 2026-05-01/);
      await act(async () => {
        cell.focus();
      });
      expect(document.activeElement).toBe(cell);

      // 1. Enter key
      await act(async () => {
        await user.keyboard('{Enter}');
      });
      expect(handleClick).toHaveBeenCalledTimes(1);
      expect(handleClick.mock.calls[0][0].date).toBe('2026-05-01');
      expect(handleClick.mock.calls[0][1].type).toBe('click');

      // 2. Space key
      await act(async () => {
        await user.keyboard(' ');
      });
      expect(handleClick).toHaveBeenCalledTimes(2);
      expect(handleClick.mock.calls[1][0].date).toBe('2026-05-01');
      expect(handleClick.mock.calls[1][1].type).toBe('click');
    });

    it('prevents navigation from moving into padding cells and clamps at calendar boundaries', () => {
      render(
        <ActivityGrid
          startDate="2026-01-01" // Jan 1, 2026 is Thursday. Sun-Wed in week 0 are padding cells.
          endDate="2026-01-10"
        />
      );

      // First in-range day is Thursday 2026-01-01
      const jan1 = screen.getByLabelText(/on 2026-01-01/);
      expect(jan1).toHaveAttribute('tabIndex', '0');

      // Press Up: Wednesday in week 0 is a padding cell. Focus must remain clamped on Jan 1
      fireEvent.keyDown(jan1, { key: 'ArrowUp' });
      expect(jan1).toHaveAttribute('tabIndex', '0');

      // Press Left: leftmost week boundary. Focus must remain clamped on Jan 1
      fireEvent.keyDown(jan1, { key: 'ArrowLeft' });
      expect(jan1).toHaveAttribute('tabIndex', '0');

      // Move to Saturday 2026-01-10 (the last in-range day)
      const jan10 = screen.getByLabelText(/on 2026-01-10/);
      fireEvent.click(jan10);
      expect(jan10).toHaveAttribute('tabIndex', '0');

      // Press Down: Saturday is row index 6 (bottom of week). Focus must remain clamped on Jan 10
      fireEvent.keyDown(jan10, { key: 'ArrowDown' });
      expect(jan10).toHaveAttribute('tabIndex', '0');

      // Press Right: rightmost week boundary. Focus must remain clamped on Jan 10
      fireEvent.keyDown(jan10, { key: 'ArrowRight' });
      expect(jan10).toHaveAttribute('tabIndex', '0');
    });

    it('displays tooltip on keyboard focus and dismisses on blur', () => {
      render(
        <ActivityGrid
          startDate="2026-05-01"
          endDate="2026-05-31"
          showTooltips={true}
        />
      );

      const cell = screen.getByLabelText(/on 2026-05-01/);

      // Keyboard focus
      fireEvent.focus(cell);
      const tooltip = screen.getByRole('tooltip');
      expect(tooltip).toBeInTheDocument();
      expect(tooltip).toHaveTextContent(/on 2026-05-01/);

      // Blur
      fireEvent.blur(cell);
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });
  });

  describe('Tooltip Scroll & Viewport Synchronization (Phase C)', () => {
    it('updates tooltip position when scroll occurs while cell is hovered', async () => {
      render(
        <ActivityGrid
          startDate="2026-05-01"
          endDate="2026-05-31"
          showTooltips={true}
        />
      );

      const cell = screen.getByLabelText(/on 2026-05-01/);

      // Initial position
      vi.spyOn(cell, 'getBoundingClientRect').mockReturnValue({
        left: 100,
        top: 200,
        width: 14,
        height: 14,
        right: 114,
        bottom: 214,
        x: 100,
        y: 200,
        toJSON: () => {},
      });

      fireEvent.mouseEnter(cell);

      const tooltip = screen.getByRole('tooltip');
      expect(tooltip).toBeInTheDocument();
      expect(tooltip).toHaveStyle({ left: '107px', top: '200px' }); // 100 + 14/2 = 107

      // Simulate scrolling: cell coordinates move
      vi.spyOn(cell, 'getBoundingClientRect').mockReturnValue({
        left: 50,
        top: 150,
        width: 14,
        height: 14,
        right: 64,
        bottom: 164,
        x: 50,
        y: 150,
        toJSON: () => {},
      });

      // Dispatch scroll on window and wait for animation frame
      await act(async () => {
        window.dispatchEvent(new Event('scroll'));
        await new Promise((r) => setTimeout(r, 20));
      });

      expect(tooltip).toHaveStyle({ left: '57px', top: '150px' }); // 50 + 7 = 57
    });

    it('updates tooltip position when viewport resizes while cell is focused', async () => {
      render(
        <ActivityGrid
          startDate="2026-05-01"
          endDate="2026-05-31"
          showTooltips={true}
        />
      );

      const cell = screen.getByLabelText(/on 2026-05-01/);

      vi.spyOn(cell, 'getBoundingClientRect').mockReturnValue({
        left: 200,
        top: 300,
        width: 20,
        height: 20,
        right: 220,
        bottom: 320,
        x: 200,
        y: 300,
        toJSON: () => {},
      });

      fireEvent.focus(cell);

      const tooltip = screen.getByRole('tooltip');
      expect(tooltip).toHaveStyle({ left: '210px', top: '300px' });

      // Simulate resize
      vi.spyOn(cell, 'getBoundingClientRect').mockReturnValue({
        left: 250,
        top: 320,
        width: 20,
        height: 20,
        right: 270,
        bottom: 340,
        x: 250,
        y: 320,
        toJSON: () => {},
      });

      await act(async () => {
        window.dispatchEvent(new Event('resize'));
        await new Promise((r) => setTimeout(r, 20));
      });

      expect(tooltip).toHaveStyle({ left: '260px', top: '320px' });
    });

    it('cleans up scroll and resize listeners when cell is blurred or mouse leaves', () => {
      const removeSpy = vi.spyOn(window, 'removeEventListener');

      render(
        <ActivityGrid
          startDate="2026-05-01"
          endDate="2026-05-31"
          showTooltips={true}
        />
      );

      const cell = screen.getByLabelText(/on 2026-05-01/);

      // Mouse enter adds listeners
      fireEvent.mouseEnter(cell);
      expect(screen.getByRole('tooltip')).toBeInTheDocument();

      // Mouse leave cleans up listeners
      fireEvent.mouseLeave(cell);
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

      const scrollCalls = removeSpy.mock.calls.filter((c) => c[0] === 'scroll');
      const resizeCalls = removeSpy.mock.calls.filter((c) => c[0] === 'resize');
      expect(scrollCalls.length).toBeGreaterThan(0);
      expect(resizeCalls.length).toBeGreaterThan(0);

      removeSpy.mockRestore();
    });

    it('disconnects ResizeObserver and cleans up listeners on component unmount while tooltip active', () => {
      let observerDisconnected = false;
      const originalResizeObserver = global.ResizeObserver;

      class MockResizeObserver {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn(() => {
          observerDisconnected = true;
        });
      }
      global.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;

      const removeSpy = vi.spyOn(window, 'removeEventListener');

      const { unmount } = render(
        <ActivityGrid
          startDate="2026-05-01"
          endDate="2026-05-31"
          showTooltips={true}
        />
      );

      const cell = screen.getByLabelText(/on 2026-05-01/);
      fireEvent.mouseEnter(cell);

      unmount();

      expect(observerDisconnected).toBe(true);
      const scrollCalls = removeSpy.mock.calls.filter((c) => c[0] === 'scroll');
      expect(scrollCalls.length).toBeGreaterThan(0);

      removeSpy.mockRestore();
      global.ResizeObserver = originalResizeObserver;
    });

    it('dismisses tooltip if hovered cell is detached from DOM during scroll', async () => {
      render(
        <ActivityGrid
          startDate="2026-05-01"
          endDate="2026-05-31"
          showTooltips={true}
        />
      );

      const cell = screen.getByLabelText(/on 2026-05-01/);
      fireEvent.mouseEnter(cell);
      expect(screen.getByRole('tooltip')).toBeInTheDocument();

      // Simulate cell detachment
      Object.defineProperty(cell, 'isConnected', { value: false, configurable: true });

      await act(async () => {
        window.dispatchEvent(new Event('scroll'));
        await new Promise((r) => setTimeout(r, 20));
      });

      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });
  });
});
