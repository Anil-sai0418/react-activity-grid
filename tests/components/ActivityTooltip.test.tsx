import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ActivityTooltip } from '../../src/components/ActivityTooltip';
import type { ActivityDay } from '../../src/types';

describe('ActivityTooltip Component', () => {
  const dayWithCount: ActivityDay = {
    date: '2026-11-16',
    count: 5,
    level: 2,
    dayOfWeek: 1,
    isInRange: true,
  };

  const dayZero: ActivityDay = {
    date: '2026-11-17',
    count: 0,
    level: 0,
    dayOfWeek: 2,
    isInRange: true,
  };

  it('returns null if day or position is null', () => {
    const { container: c1 } = render(<ActivityTooltip day={null} pos={{ x: 100, y: 100 }} />);
    expect(c1).toBeEmptyDOMElement();

    const { container: c2 } = render(<ActivityTooltip day={dayWithCount} pos={null} />);
    expect(c2).toBeEmptyDOMElement();
  });

  it('renders default tooltip text for non-zero activity', () => {
    render(<ActivityTooltip day={dayWithCount} pos={{ x: 150, y: 200 }} />);

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toBeInTheDocument();
    expect(tooltip).toHaveTextContent('5 activities on 2026-11-16');
    expect(tooltip).toHaveStyle({ left: '150px', top: '200px' });
  });

  it('renders "No activities on YYYY-MM-DD" for 0 count', () => {
    render(<ActivityTooltip day={dayZero} pos={{ x: 150, y: 200 }} />);

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('No activities on 2026-11-17');
  });

  it('renders custom tooltip content when renderTooltip is provided', () => {
    render(
      <ActivityTooltip
        day={dayWithCount}
        pos={{ x: 150, y: 200 }}
        renderTooltip={(d) => <span data-testid="custom-tooltip">{d.date} - Score: {d.count}</span>}
      />
    );

    expect(screen.getByTestId('custom-tooltip')).toHaveTextContent('2026-11-16 - Score: 5');
  });
});
