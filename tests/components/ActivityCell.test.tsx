import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ActivityCell } from '../../src/components/ActivityCell';
import type { ActivityDay } from '../../src/types';

describe('ActivityCell Component', () => {
  const activeDay: ActivityDay = {
    date: '2026-11-16',
    count: 8,
    level: 3,
    dayOfWeek: 1,
    isInRange: true,
  };

  const padDay: ActivityDay = {
    date: '2026-11-15',
    count: 0,
    level: 0,
    dayOfWeek: 0,
    isInRange: false,
  };

  it('renders a button with role="gridcell" for active days', () => {
    const handleEnter = vi.fn();
    const handleLeave = vi.fn();
    const handleClick = vi.fn();
    const handleFocus = vi.fn();
    const handleBlur = vi.fn();

    render(
      <ActivityCell
        day={activeDay}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onClick={handleClick}
      />
    );

    const cell = screen.getByRole('gridcell');
    expect(cell).toBeInTheDocument();
    expect(cell).toHaveAttribute('data-level', '3');
    expect(cell).toHaveAttribute('data-count', '8');
    expect(cell).toHaveAttribute('aria-label', '8 activities on 2026-11-16');

    fireEvent.click(cell);
    expect(handleClick).toHaveBeenCalledTimes(1);

    fireEvent.mouseEnter(cell);
    expect(handleEnter).toHaveBeenCalledTimes(1);

    fireEvent.mouseLeave(cell);
    expect(handleLeave).toHaveBeenCalledTimes(1);
  });

  it('renders an inactive padding gridcell with aria-disabled when isInRange is false', () => {
    const { container } = render(
      <ActivityCell
        day={padDay}
        onMouseEnter={vi.fn()}
        onMouseLeave={vi.fn()}
        onFocus={vi.fn()}
        onBlur={vi.fn()}
        onClick={vi.fn()}
      />
    );

    // Conforms to ARIA gridcell semantics inside role="row" while conveying disabled state
    const pad = screen.getByRole('gridcell');
    expect(pad).toBeInTheDocument();
    expect(pad).toHaveAttribute('aria-disabled', 'true');
    expect(pad).toHaveAttribute('tabIndex', '-1');
    expect(pad).toHaveClass('rag-cell--pad');
    expect(container.querySelector('button')).not.toBeInTheDocument();
  });

  it('supports custom getAriaLabel formatter', () => {
    render(
      <ActivityCell
        day={activeDay}
        getAriaLabel={(d) => `${d.date}: ${d.count} points`}
        onMouseEnter={vi.fn()}
        onMouseLeave={vi.fn()}
        onFocus={vi.fn()}
        onBlur={vi.fn()}
        onClick={vi.fn()}
      />
    );

    expect(screen.getByLabelText('2026-11-16: 8 points')).toBeInTheDocument();
  });
});
