# react-activity-grid

> A lightweight, accessible, zero-dependency React activity heatmap and contribution calendar inspired by GitHub.

[![npm version](https://img.shields.io/npm/v/react-activity-grid.svg)](https://www.npmjs.com/package/react-activity-grid)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue.svg)](https://www.typescriptlang.org/)
[![Bundle Size](https://img.shields.io/badge/bundle%20size-%3C5.2%20kB%20gzipped-success.svg)](https://bundlephobia.com/package/react-activity-grid)
[![Vitest](https://img.shields.io/badge/tested%20with-vitest-yellow.svg)](https://vitest.dev/)

---

## ✨ Highlights

- 🎯 **Developer-First Philosophy**: *"We provide the activity grid. Developers provide the design."* No forced themes or proprietary design systems.
- 🚀 **Ultra-lightweight**: ~5.1 kB minified + gzipped, **zero runtime dependencies** (no `moment`, `date-fns`, or `dayjs`).
- 🎨 **CSS Variable-Based Styling**: Style levels using standard semantic CSS properties (`--activity-level-0` through `--activity-level-4`). Seamlessly integrates with Tailwind, CSS Modules, or vanilla CSS.
- ♿ **WAI-ARIA Accessible**: Full keyboard navigation, `role="grid"`, `role="gridcell"`, and customizable screen reader labels.
- 📅 **Flexible Date Ranges**: Trailing 52-week view, single-year shortcut (`year={2026}`), or custom `startDate` and `endDate`.
- ⚙️ **Smart Intensity Scales**: Configurable cutoffs, linear divisions, or dynamic statistical quartiles.
- 🧩 **Headless Engine Included**: Standalone pure TypeScript calendar logic decoupled from React (`generateCalendar`, `calculateIntensity`, `dateUtils`).
- 📦 **Dual ESM & CommonJS**: Full modern module resolution with bundled TypeScript declarations (`.d.ts`).

---

## 📦 Installation

```bash
npm install react-activity-grid
```

*or with yarn / pnpm:*

```bash
yarn add react-activity-grid
# or
pnpm add react-activity-grid
```

---

## 🚀 Quick Start

Import the component and stylesheet:

```tsx
import { ActivityGrid } from 'react-activity-grid';
import 'react-activity-grid/styles.css';

const activities = [
  { date: '2026-01-01', count: 4 },
  { date: '2026-05-15', count: 12 },
  { date: '2026-11-16', count: 8 },
];

export function App() {
  return (
    <ActivityGrid
      data={activities}
      startDate="2026-01-01"
      endDate="2026-12-31"
      showTooltips
      showLegend
    />
  );
}
```

---

## 🎨 Styling with CSS Variables

The component comes with neutral, high-contrast slate fallback colors out of the box. To match your application's design system, simply override the CSS variables at `:root`, on a parent container, or via a custom CSS class:

```css
/* Blue theme (e.g. Tailwind blue) */
.my-blue-grid {
  --activity-level-0: #f8fafc;
  --activity-level-1: #bfdbfe;
  --activity-level-2: #60a5fa;
  --activity-level-3: #2563eb;
  --activity-level-4: #1d4ed8;
}

/* Emerald theme (e.g. fitness / habit streak) */
.my-emerald-grid {
  --activity-level-0: #f0fdf4;
  --activity-level-1: #bbf7d0;
  --activity-level-2: #4ade80;
  --activity-level-3: #16a34a;
  --activity-level-4: #15803d;
}
```

Then pass the class name:

```tsx
<ActivityGrid data={activities} className="my-blue-grid" />
```

### Supported CSS Variables

| Variable | Description | Default |
| :--- | :--- | :--- |
| `--activity-level-0` | No activity cell color | `#f1f5f9` (Slate 100) |
| `--activity-level-1` | Low activity cell color | `#cbd5e1` (Slate 300) |
| `--activity-level-2` | Medium activity cell color | `#94a3b8` (Slate 400) |
| `--activity-level-3` | High activity cell color | `#64748b` (Slate 500) |
| `--activity-level-4` | Very high activity cell color | `#334155` (Slate 700) |
| `--activity-cell-size` | Cell width and height | `12px` |
| `--activity-cell-gap` | Spacing between cells | `3px` |
| `--activity-cell-radius` | Cell border corner radius | `2px` |
| `--activity-text-color` | Month, weekday, and legend label text | `#64748b` |
| `--activity-border-color` | Subtle cell border | `rgba(0, 0, 0, 0.07)` |
| `--activity-tooltip-bg` | Floating hover tooltip background | `#0f172a` |
| `--activity-tooltip-color` | Floating hover tooltip text | `#f8fafc` |

---

## ⚙️ Date Range Configurations

### 1. By Year Shortcut
Render Jan 1 through Dec 31 of any year:

```tsx
<ActivityGrid data={activities} year={2026} />
```

### 2. Custom Date Range
Render any custom window:

```tsx
<ActivityGrid
  data={activities}
  startDate="2026-06-01"
  endDate="2026-12-31"
/>
```

### 3. Trailing 52 Weeks (Default)
If `startDate` is omitted, `react-activity-grid` automatically renders the last 52 weeks (365 days) ending today:

```tsx
<ActivityGrid data={activities} />
```

### 4. Week Start (Sunday vs Monday)
Change the starting row to Monday (ISO standard):

```tsx
<ActivityGrid data={activities} weekStart={1} />
```

---

## 📊 Activity Intensity Strategies

Assign activity levels based on your dataset:

### Explicit Cutoffs (Default)
Levels 0 to 4 determined by counts:
- Level 0: `0`
- Level 1: `1 <= count < 3`
- Level 2: `3 <= count < 6`
- Level 3: `6 <= count < 10`
- Level 4: `count >= 10`

Customize cutoffs:
```tsx
<ActivityGrid data={activities} thresholds={[5, 10, 25, 50]} />
```

### Dynamic Quartiles
Automatically divides non-zero activities into 25th, 50th, and 75th percentiles:
```tsx
<ActivityGrid data={activities} thresholds="quartile" />
```

### Linear Divisions
Divides maximum count into 4 equal segments:
```tsx
<ActivityGrid data={activities} thresholds="linear" />
```

### Custom Threshold Function
```tsx
<ActivityGrid
  data={activities}
  thresholds={(count, max) => (count > 20 ? 4 : count > 0 ? 1 : 0)}
/>
```

---

## 🛠️ Interactivity & Tooltips

### Event Handling
```tsx
<ActivityGrid
  data={activities}
  onCellClick={(day, event) => {
    console.log(`Clicked on ${day.date} with ${day.count} activities`);
  }}
  onCellHover={(day) => {
    if (day) console.log(`Hovering ${day.date}`);
  }}
/>
```

### Custom Tooltip Rendering
```tsx
<ActivityGrid
  data={activities}
  renderTooltip={(day) => (
    <div>
      <strong>{day.date}</strong>: {day.count} contributions
      {day.metadata?.commitMessage && <p>{day.metadata.commitMessage}</p>}
    </div>
  )}
/>
```

### Custom Cell Slot
```tsx
<ActivityGrid
  data={activities}
  renderCell={(day, defaultElement) => (
    <div title={`Custom day ${day.date}`}>
      {defaultElement}
    </div>
  )}
/>
```

---

## 📖 Component API Reference

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `data` | `ActivityRecord[]` | `[]` | Array of `{ date: string; count: number; metadata?: any }` |
| `year` | `number` | `undefined` | Shorthand to render full calendar year (e.g. `2026`) |
| `startDate` | `string \| Date` | `52 weeks ago` | Start date (`YYYY-MM-DD` or `Date`) |
| `endDate` | `string \| Date` | `Today` | End date (`YYYY-MM-DD` or `Date`) |
| `weekStart` | `0 \| 1` | `0` | First day of week: `0` (Sun) or `1` (Mon) |
| `colorPalette` | `[string, string, string, string, string]` | `undefined` | 5 colors for levels 0–4 (overrides default CSS palette) |
| `theme` | `string` | `undefined` | Optional CSS class helper (`rag-theme-${theme}`) |
| `thresholds` | `number[] \| 'linear' \| 'quartile' \| Function` | `[1, 3, 6, 10]` | Threshold strategy for intensity levels |
| `cellSize` | `number` | `12` | Cell width and height in pixels |
| `cellGap` | `number` | `3` | Gap between cells in pixels |
| `cellRadius` | `number` | `2` | Cell border radius in pixels |
| `showMonthLabels` | `boolean` | `true` | Display month names above columns |
| `monthLabels` | `string[] \| ((month: number) => string)` | `Default` | Custom month labels or formatter |
| `showWeekdayLabels` | `boolean` | `true` | Display weekday labels along rows |
| `weekdayLabels` | `string[] \| ((day: number) => string)` | `Default` | Custom weekday labels or formatter |
| `isWeekdayVisible` | `(dayIndex: number) => boolean` | `Mon/Wed/Fri` | Custom filter for visible weekday rows |
| `showTooltips` | `boolean` | `true` | Enable built-in floating tooltip |
| `renderTooltip` | `(day: ActivityDay) => ReactNode` | `Default` | Custom tooltip contents |
| `showLegend` | `boolean` | `true` | Display bottom color swatches legend |
| `legendLabels` | `{ less?: string; more?: string }` | `{ less: 'Less', more: 'More' }` | Labels for the legend |
| `showTotalSummary` | `boolean` | `false` | Display total activities count |
| `renderSummary` | `(total: number, range: string) => ReactNode` | `Default` | Custom summary text renderer |
| `getAriaLabel` | `(day: ActivityDay) => string` | `Default` | Screen reader label generator |
| `onCellClick` | `(day: ActivityDay, event) => void` | `undefined` | Cell click event callback |
| `onCellHover` | `(day: ActivityDay \| null, event) => void` | `undefined` | Cell hover/focus callback |
| `renderCell` | `(day: ActivityDay, defaultElement) => ReactNode` | `undefined` | Custom cell renderer slot |
| `className` | `string` | `''` | Extra class name for container |
| `style` | `React.CSSProperties` | `{}` | Inline styles for container |

---

## ♿ Accessibility

`react-activity-grid` adheres to WCAG 2.1 AA specifications and WAI-ARIA grid design patterns:
- **Semantic ARIA Grid Hierarchy**: One container `role="grid"` containing exactly 7 weekday `role="row"` elements, each populated with date `role="gridcell"` elements across all generated weeks.
- **Roving Tabindex**: Exactly one active cell has `tabIndex={0}` across the entire calendar, while other cells use `tabIndex={-1}`. Keyboard users never have to tab through hundreds of cells.
- **2D Keyboard Navigation**:
  - `ArrowLeft` / `ArrowRight`: Move between adjacent weeks.
  - `ArrowUp` / `ArrowDown`: Move between adjacent weekdays.
  - `Home` / `End`: Jump to the first or last in-range day of the current weekday row.
  - `Ctrl+Home` / `Ctrl+End` (or `Cmd` on macOS): Jump to the calendar's absolute start or end date.
  - `Enter` / `Space`: Activate cell selection natively via `<button>` semantics.
- **Out-of-range Padding**: Padding cells render with `role="gridcell"`, `aria-disabled="true"`, and `tabIndex={-1}`, maintaining a structurally valid ARIA grid.
- **Accessible Screen Reader Labels**: Every active cell provides an informative `aria-label` describing activity count and formatted date, fully customizable via `getAriaLabel`.

---

## 🧩 Headless Core Engine

The date calculations, intensity algorithms, and grid generation are completely decoupled from React and can be imported directly:

```typescript
import { generateCalendar, createIntensityResolver, toUTCDate } from 'react-activity-grid';

const grid = generateCalendar({
  year: 2026,
  data: [{ date: '2026-01-01', count: 10 }],
});

console.log(grid.weeks); // 52+ columns of 7 days
console.log(grid.totalActivities); // 10
```

---

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and our [Code of Conduct](./CODE_OF_CONDUCT.md).

```bash
# Clone the repository
git clone https://github.com/anilsainunna/react-activity-grid.git

# Install dependencies
npm install

# Start playground
npm run dev

# Run tests
npm test

# Run build
npm run build
```

---

## 📄 License

[MIT](./LICENSE) © [Anil Sai Nunna](https://github.com/anilsainunna)
