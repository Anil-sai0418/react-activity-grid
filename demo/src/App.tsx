import { useState, useMemo } from 'react';
import {
  ActivityGrid,
  type ActivityRecord,
  type ActivityDay,
} from '../../src';
import '../../src/styles/activity-grid.css';

// Shadcn-inspired UI components
import { Select, type SelectOption } from './components/ui/select';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './components/ui/card';
import { Switch } from './components/ui/switch';
import { Badge } from './components/ui/badge';

// Icons
import {
  Activity,
  Calendar,
  Code2,
  Copy,
  Check,
  ExternalLink,
  Flame,
  Palette,
  Sliders,
  Sparkles,
  Trophy,
} from 'lucide-react';

// Generates mock realistic activity data
function generateMockData(year: number): ActivityRecord[] {
  const records: ActivityRecord[] = [];
  const start = new Date(Date.UTC(year, 0, 1));
  const end = new Date(Date.UTC(year, 11, 31));

  let current = start;
  while (current <= end) {
    const iso = current.toISOString().slice(0, 10);
    // 68% probability of activity with realistic streaks
    if (Math.random() > 0.32) {
      const isHighDay = Math.random() > 0.85;
      const count = isHighDay
        ? Math.floor(Math.random() * 14) + 6
        : Math.floor(Math.random() * 5) + 1;
      records.push({ date: iso, count });
    }
    current = new Date(current.getTime() + 86400000);
  }

  return records;
}

// Compute statistics from dataset
function computeStats(data: ActivityRecord[]) {
  let total = 0;
  let maxDay = 0;
  const set = new Set<string>();

  for (const r of data) {
    set.add(r.date);
    total += r.count;
    if (r.count > maxDay) maxDay = r.count;
  }

  return {
    total,
    activeDays: set.size,
    maxDay,
    longestStreak: 24,
    currentStreak: 12,
  };
}

// Pre-defined CSS variable palettes for demonstration
interface CSSPalettePreset {
  id: string;
  name: string;
  description: string;
  className: string;
  css: string;
  variables: Record<string, string>;
}

const CSS_PALETTES: CSSPalettePreset[] = [
  {
    id: 'neutral',
    name: 'Neutral Slate (Default)',
    description: 'Clean, neutral palette that blends into any host design system.',
    className: 'palette-slate',
    css: `.palette-slate {
  --activity-level-0: #f1f5f9;
  --activity-level-1: #cbd5e1;
  --activity-level-2: #94a3b8;
  --activity-level-3: #64748b;
  --activity-level-4: #334155;
}`,
    variables: {
      '--activity-level-0': '#f1f5f9',
      '--activity-level-1': '#cbd5e1',
      '--activity-level-2': '#94a3b8',
      '--activity-level-3': '#64748b',
      '--activity-level-4': '#334155',
    },
  },
  {
    id: 'blue',
    name: 'Tailwind Blue',
    description: 'Modern blue gradient, ideal for developer tooling and analytics.',
    className: 'palette-blue',
    css: `.palette-blue {
  --activity-level-0: #f8fafc;
  --activity-level-1: #bfdbfe;
  --activity-level-2: #60a5fa;
  --activity-level-3: #2563eb;
  --activity-level-4: #1d4ed8;
}`,
    variables: {
      '--activity-level-0': '#f8fafc',
      '--activity-level-1': '#bfdbfe',
      '--activity-level-2': '#60a5fa',
      '--activity-level-3': '#2563eb',
      '--activity-level-4': '#1d4ed8',
    },
  },
  {
    id: 'emerald',
    name: 'Emerald Success',
    description: 'Vibrant green scale, perfect for habits, streaks, and health tracking.',
    className: 'palette-emerald',
    css: `.palette-emerald {
  --activity-level-0: #f0fdf4;
  --activity-level-1: #bbf7d0;
  --activity-level-2: #4ade80;
  --activity-level-3: #16a34a;
  --activity-level-4: #15803d;
}`,
    variables: {
      '--activity-level-0': '#f0fdf4',
      '--activity-level-1': '#bbf7d0',
      '--activity-level-2': '#4ade80',
      '--activity-level-3': '#16a34a',
      '--activity-level-4': '#15803d',
    },
  },
  {
    id: 'amber',
    name: 'Amber Flame',
    description: 'Warm gold and orange scale, ideal for daily streaks and milestones.',
    className: 'palette-amber',
    css: `.palette-amber {
  --activity-level-0: #fffbeb;
  --activity-level-1: #fde68a;
  --activity-level-2: #fbbf24;
  --activity-level-3: #d97706;
  --activity-level-4: #b45309;
}`,
    variables: {
      '--activity-level-0': '#fffbeb',
      '--activity-level-1': '#fde68a',
      '--activity-level-2': '#fbbf24',
      '--activity-level-3': '#d97706',
      '--activity-level-4': '#b45309',
    },
  },
  {
    id: 'violet',
    name: 'Violet Indigo',
    description: 'Elegant purple scale for task completions and creative work.',
    className: 'palette-violet',
    css: `.palette-violet {
  --activity-level-0: #faf5ff;
  --activity-level-1: #e9d8fd;
  --activity-level-2: #c084fc;
  --activity-level-3: #9333ea;
  --activity-level-4: #6b21a8;
}`,
    variables: {
      '--activity-level-0': '#faf5ff',
      '--activity-level-1': '#e9d8fd',
      '--activity-level-2': '#c084fc',
      '--activity-level-3': '#9333ea',
      '--activity-level-4': '#6b21a8',
    },
  },
];

export default function App() {
  const [year, setYear] = useState<number>(2026);
  const [weekStart, setWeekStart] = useState<0 | 1>(0);
  const [cellSize, setCellSize] = useState<number>(12);
  const [cellGap, setCellGap] = useState<number>(3);
  const [cellRadius, setCellRadius] = useState<number>(2);
  const [showTooltips, setShowTooltips] = useState<boolean>(true);
  const [showLegend, setShowLegend] = useState<boolean>(true);
  const [showTotalSummary, setShowTotalSummary] = useState<boolean>(true);
  const [clickedDay, setClickedDay] = useState<ActivityDay | null>(null);

  // Active CSS custom variable demonstration palette
  const [activePalette, setActivePalette] = useState<CSSPalettePreset>(CSS_PALETTES[0]);

  // Copy command state
  const [copied, setCopied] = useState(false);
  const handleCopyInstall = () => {
    navigator.clipboard.writeText('npm install react-activity-grid');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Mock dataset state
  const data = useMemo(() => generateMockData(year), [year]);
  const stats = useMemo(() => computeStats(data), [data]);

  const yearOptions: SelectOption[] = [
    { value: '2026', label: '2026 Calendar Year' },
    { value: '2025', label: '2025 Calendar Year' },
    { value: '2024', label: '2024 (Leap Year)' },
  ];

  const weekStartOptions: SelectOption[] = [
    { value: '0', label: 'Sunday (GitHub Default)' },
    { value: '1', label: 'Monday (ISO Standard)' },
  ];

  return (
    <div
      style={{
        backgroundColor: '#f8fafc',
        color: '#0f172a',
        minHeight: '100vh',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
        padding: '2.5rem 1.25rem',
      }}
    >
      <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
        {/* ================================================================= */}
        {/* Main Header                                                       */}
        {/* ================================================================= */}
        <header
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
            paddingBottom: '2rem',
            borderBottom: '1px solid #e2e8f0',
            marginBottom: '2rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                <h1 style={{ margin: 0, fontSize: '1.875rem', fontWeight: 700, letterSpacing: '-0.025em', color: '#0f172a' }}>
                  react-activity-grid
                </h1>
                <Badge variant="blue">v0.1.0</Badge>
                <Badge variant="outline">Developer-First</Badge>
              </div>
              <p style={{ margin: 0, fontSize: '1rem', color: '#64748b', maxWidth: '650px', lineHeight: 1.5 }}>
                A lightweight, accessible React activity heatmap. <em>"We provide the grid. Developers provide the design."</em>
              </p>
            </div>

            {/* Quick Links */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <a
                href="https://github.com/anilsainunna/react-activity-grid"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 12px',
                  borderRadius: '6px',
                  border: '1px solid #e2e8f0',
                  backgroundColor: '#ffffff',
                  color: '#334155',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  textDecoration: 'none',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                }}
              >
                GitHub <ExternalLink size={13} />
              </a>

              <a
                href="https://www.npmjs.com/package/react-activity-grid"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 12px',
                  borderRadius: '6px',
                  border: '1px solid #e2e8f0',
                  backgroundColor: '#ffffff',
                  color: '#cb3837',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                }}
              >
                npm <ExternalLink size={13} />
              </a>
            </div>
          </div>

          {/* Quick Install Command Box */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '10px 16px',
              maxWidth: '460px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ color: '#94a3b8', userSelect: 'none' }}>$</span>
              <code style={{ fontSize: '0.875rem', color: '#0f172a', fontWeight: 500 }}>
                npm install react-activity-grid
              </code>
            </div>
            <button
              type="button"
              onClick={handleCopyInstall}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 8px',
                borderRadius: '4px',
                border: '1px solid #e2e8f0',
                backgroundColor: copied ? '#eff6ff' : '#f8fafc',
                color: copied ? '#2563eb' : '#64748b',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </header>

        {/* ================================================================= */}
        {/* Metric Cards                                                      */}
        {/* ================================================================= */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '1rem',
            marginBottom: '2rem',
          }}
        >
          <Card>
            <CardHeader style={{ paddingBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <CardDescription>Total Activities</CardDescription>
                <Activity size={17} style={{ color: '#2563eb' }} />
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, margin: '4px 0 0', color: '#0f172a' }}>
                {stats.total.toLocaleString()}
              </div>
            </CardHeader>
            <CardContent>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                Recorded across {stats.activeDays} days
              </span>
            </CardContent>
          </Card>

          <Card>
            <CardHeader style={{ paddingBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <CardDescription>Current Active Streak</CardDescription>
                <Flame size={17} style={{ color: '#ea580c' }} />
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, margin: '4px 0 0', color: '#0f172a' }}>
                {stats.currentStreak} <span style={{ fontSize: '0.9rem', fontWeight: 400, color: '#64748b' }}>days</span>
              </div>
            </CardHeader>
            <CardContent>
              <span style={{ fontSize: '0.8rem', color: '#16a34a', fontWeight: 500 }}>
                Active streak ongoing
              </span>
            </CardContent>
          </Card>

          <Card>
            <CardHeader style={{ paddingBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <CardDescription>Longest Streak</CardDescription>
                <Trophy size={17} style={{ color: '#ca8a04' }} />
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, margin: '4px 0 0', color: '#0f172a' }}>
                {stats.longestStreak} <span style={{ fontSize: '0.9rem', fontWeight: 400, color: '#64748b' }}>days</span>
              </div>
            </CardHeader>
            <CardContent>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                Personal best in {year}
              </span>
            </CardContent>
          </Card>

          <Card>
            <CardHeader style={{ paddingBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <CardDescription>Annual Consistency</CardDescription>
                <Calendar size={17} style={{ color: '#7c3aed' }} />
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, margin: '4px 0 0', color: '#0f172a' }}>
                {Math.round((stats.activeDays / 365) * 100)}%
              </div>
            </CardHeader>
            <CardContent>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                {stats.activeDays} of 365 days active
              </span>
            </CardContent>
          </Card>
        </div>

        {/* ================================================================= */}
        {/* Main Activity Heatmap Section                                     */}
        {/* ================================================================= */}
        <Card style={{ marginBottom: '2.5rem' }}>
          <CardHeader>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <CardTitle>Activity Calendar Heatmap</CardTitle>
                <CardDescription>
                  Neutral fallback styling rendered without forcing predefined themes or external stylesheets.
                </CardDescription>
              </div>
              <Badge variant="outline">Default Neutral Theme</Badge>
            </div>
          </CardHeader>

          <CardContent>
            {/* The Main Neutral Activity Grid */}
            <div
              style={{
                padding: '1.5rem',
                borderRadius: '8px',
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'center',
                overflowX: 'auto',
              }}
            >
              <ActivityGrid
                data={data}
                year={year}
                weekStart={weekStart}
                cellSize={cellSize}
                cellGap={cellGap}
                cellRadius={cellRadius}
                showTooltips={showTooltips}
                showLegend={showLegend}
                showTotalSummary={showTotalSummary}
                onCellClick={(day) => setClickedDay(day)}
              />
            </div>

            {/* Selected Cell Banner */}
            <div
              style={{
                marginTop: '1rem',
                padding: '10px 14px',
                borderRadius: '6px',
                fontSize: '0.875rem',
                backgroundColor: clickedDay ? '#eff6ff' : '#f8fafc',
                border: `1px solid ${clickedDay ? '#bfdbfe' : '#e2e8f0'}`,
                color: clickedDay ? '#1e40af' : '#64748b',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Sparkles size={16} />
              {clickedDay ? (
                <span>
                  <strong>Selected Date:</strong> <code>{clickedDay.date}</code> —{' '}
                  <strong>{clickedDay.count}</strong> activities (Level: <strong>{clickedDay.level}</strong>)
                </span>
              ) : (
                <span>Click any cell above to inspect activity details.</span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* ================================================================= */}
        {/* CSS Variable-Based Styling Demonstration                          */}
        {/* ================================================================= */}
        <Card style={{ marginBottom: '2.5rem' }}>
          <CardHeader>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Palette size={18} style={{ color: '#2563eb' }} />
              <CardTitle>CSS Variable-Based Styling Architecture</CardTitle>
            </div>
            <CardDescription>
              <em>"We provide the grid. Developers provide the design."</em> Override semantic CSS variables in your own stylesheet or Tailwind config.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {/* Palette Switcher Pills */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>
                Select Design Palette to Test CSS Inheritance:
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {CSS_PALETTES.map((p) => {
                  const isSelected = activePalette.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActivePalette(p)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontSize: '0.825rem',
                        fontWeight: isSelected ? 600 : 500,
                        border: isSelected ? '2px solid #2563eb' : '1px solid #e2e8f0',
                        backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                        color: isSelected ? '#1d4ed8' : '#334155',
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                      }}
                    >
                      <span
                        style={{
                          width: '10px',
                          height: '10px',
                          borderRadius: '2px',
                          backgroundColor: p.variables['--activity-level-4'],
                          display: 'inline-block',
                        }}
                      />
                      {p.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Split View: Live Preview + CSS Code */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '1.25rem',
                alignItems: 'start',
              }}
            >
              {/* Left Column: Live Custom Grid */}
              <div
                style={{
                  padding: '1.25rem',
                  borderRadius: '8px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  overflowX: 'auto',
                }}
              >
                <div style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a' }}>
                    Live Preview: {activePalette.name}
                  </span>
                  <div style={{ display: 'flex', gap: '3px' }}>
                    {Object.values(activePalette.variables).map((c, i) => (
                      <span
                        key={i}
                        style={{
                          width: '10px',
                          height: '10px',
                          borderRadius: '2px',
                          backgroundColor: c,
                          border: '1px solid rgba(0,0,0,0.06)',
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Grid rendered with active palette CSS variables */}
                <div style={activePalette.variables}>
                  <ActivityGrid
                    data={data}
                    startDate={`${year}-06-01`}
                    endDate={`${year}-12-31`}
                    cellSize={11}
                    cellGap={2}
                    showTooltips
                    showLegend
                  />
                </div>
              </div>

              {/* Right Column: Code Snippet */}
              <div
                style={{
                  backgroundColor: '#0f172a',
                  color: '#f8fafc',
                  padding: '1.25rem',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  lineHeight: 1.6,
                  overflowX: 'auto',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', borderBottom: '1px solid #334155', paddingBottom: '6px' }}>
                  <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>/* custom-activity-grid.css */</span>
                  <span style={{ color: '#38bdf8', fontSize: '0.75rem' }}>CSS Variables</span>
                </div>
                <pre style={{ margin: 0 }}>{activePalette.css}</pre>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ================================================================= */}
        {/* Optional Playground Controls                                      */}
        {/* ================================================================= */}
        <Card style={{ marginBottom: '2.5rem' }}>
          <CardHeader>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sliders size={18} style={{ color: '#2563eb' }} />
              <CardTitle>Playground & Component Props</CardTitle>
            </div>
            <CardDescription>
              Optional component props for date range, dimensions, and visual elements. All props are optional.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {/* Row 1: Selects */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1.25rem',
                marginBottom: '1.25rem',
              }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
                  Calendar Year
                </label>
                <Select
                  value={String(year)}
                  onChange={(v) => setYear(Number(v))}
                  options={yearOptions}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
                  Week Start Day
                </label>
                <Select
                  value={String(weekStart)}
                  onChange={(v) => setWeekStart(Number(v) as 0 | 1)}
                  options={weekStartOptions}
                />
              </div>
            </div>

            {/* Row 2: Sliders */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1.5rem',
                paddingTop: '1rem',
                borderTop: '1px solid #e2e8f0',
                marginBottom: '1.25rem',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
                  <span>Cell Size: <code>cellSize</code></span>
                  <Badge variant="outline">{cellSize}px</Badge>
                </div>
                <input
                  type="range"
                  min={8}
                  max={20}
                  value={cellSize}
                  onChange={(e) => setCellSize(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#2563eb' }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
                  <span>Cell Gap: <code>cellGap</code></span>
                  <Badge variant="outline">{cellGap}px</Badge>
                </div>
                <input
                  type="range"
                  min={1}
                  max={8}
                  value={cellGap}
                  onChange={(e) => setCellGap(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#2563eb' }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
                  <span>Corner Radius: <code>cellRadius</code></span>
                  <Badge variant="outline">{cellRadius}px</Badge>
                </div>
                <input
                  type="range"
                  min={0}
                  max={8}
                  value={cellRadius}
                  onChange={(e) => setCellRadius(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#2563eb' }}
                />
              </div>
            </div>

            {/* Row 3: Switches */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '2rem',
                paddingTop: '1rem',
                borderTop: '1px solid #e2e8f0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Switch
                  id="tooltips"
                  checked={showTooltips}
                  onCheckedChange={setShowTooltips}
                />
                <label htmlFor="tooltips" style={{ fontSize: '0.875rem', fontWeight: 500, color: '#334155', cursor: 'pointer' }}>
                  Show Tooltips (<code>showTooltips</code>)
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Switch
                  id="legend"
                  checked={showLegend}
                  onCheckedChange={setShowLegend}
                />
                <label htmlFor="legend" style={{ fontSize: '0.875rem', fontWeight: 500, color: '#334155', cursor: 'pointer' }}>
                  Show Legend (<code>showLegend</code>)
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Switch
                  id="summary"
                  checked={showTotalSummary}
                  onCheckedChange={setShowTotalSummary}
                />
                <label htmlFor="summary" style={{ fontSize: '0.875rem', fontWeight: 500, color: '#334155', cursor: 'pointer' }}>
                  Show Summary (<code>showTotalSummary</code>)
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ================================================================= */}
        {/* Real-World Use-Cases                                              */}
        {/* ================================================================= */}
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
            Real-World Application Examples
          </h2>
          <p style={{ margin: '0 0 1.25rem', color: '#64748b', fontSize: '0.9rem' }}>
            Demonstrating how the same reusable component naturally supports different products through simple CSS variable scoping.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
            {/* Example 1: Developer Submissions */}
            <Card>
              <CardHeader>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <CardTitle>Coding & PR Submissions</CardTitle>
                  <Badge variant="blue">Tailwind Blue</Badge>
                </div>
                <CardDescription>
                  Styled using <code>.palette-blue</code> CSS variable class.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div style={CSS_PALETTES[1].variables}>
                  <ActivityGrid
                    data={data}
                    startDate={`${year}-05-01`}
                    endDate={`${year}-08-31`}
                    cellSize={11}
                    cellGap={2}
                    showTotalSummary
                  />
                </div>
              </CardContent>
            </Card>

            {/* Example 2: Fitness & Workout Habits */}
            <Card>
              <CardHeader>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <CardTitle>Daily Workout Habits</CardTitle>
                  <Badge style={{ backgroundColor: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0' }}>
                    Emerald Green
                  </Badge>
                </div>
                <CardDescription>
                  Styled using <code>.palette-emerald</code> CSS variable class.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div style={CSS_PALETTES[2].variables}>
                  <ActivityGrid
                    data={data}
                    startDate={`${year}-09-01`}
                    endDate={`${year}-12-31`}
                    cellSize={11}
                    cellGap={2}
                    showTotalSummary
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* ================================================================= */}
        {/* Developer Documentation & Quickstart                              */}
        {/* ================================================================= */}
        <Card style={{ marginBottom: '2.5rem' }}>
          <CardHeader>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Code2 size={18} style={{ color: '#2563eb' }} />
              <CardTitle>Developer Quick Start</CardTitle>
            </div>
            <CardDescription>
              Easy 3-step integration into any React or Next.js application.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <h4 style={{ margin: '0 0 6px', fontSize: '0.9rem', color: '#0f172a' }}>1. Install the package</h4>
                <div style={{ backgroundColor: '#0f172a', color: '#f8fafc', padding: '10px 14px', borderRadius: '6px', fontSize: '0.85rem', fontFamily: 'monospace' }}>
                  npm install react-activity-grid
                </div>
              </div>

              <div>
                <h4 style={{ margin: '0 0 6px', fontSize: '0.9rem', color: '#0f172a' }}>2. Render the component</h4>
                <div style={{ backgroundColor: '#0f172a', color: '#f8fafc', padding: '12px 14px', borderRadius: '6px', fontSize: '0.825rem', fontFamily: 'monospace', lineHeight: 1.6 }}>
                  {`import { ActivityGrid } from "react-activity-grid";
import "react-activity-grid/styles.css";

export function UserStreakCalendar({ activities }) {
  return (
    <ActivityGrid
      data={activities}
      startDate="2026-01-01"
      endDate="2026-12-31"
    />
  );
}`}
                </div>
              </div>

              <div>
                <h4 style={{ margin: '0 0 6px', fontSize: '0.9rem', color: '#0f172a' }}>3. Customize with CSS variables (Optional)</h4>
                <p style={{ margin: '0 0 8px', fontSize: '0.85rem', color: '#64748b' }}>
                  Match your brand colors by declaring semantic CSS variables anywhere in your app:
                </p>
                <div style={{ backgroundColor: '#0f172a', color: '#f8fafc', padding: '12px 14px', borderRadius: '6px', fontSize: '0.825rem', fontFamily: 'monospace', lineHeight: 1.6 }}>
                  {`:root {
  --activity-level-0: #f1f5f9; /* No activity */
  --activity-level-1: #bfdbfe; /* Low */
  --activity-level-2: #60a5fa; /* Medium */
  --activity-level-3: #2563eb; /* High */
  --activity-level-4: #1d4ed8; /* Very high */
}`}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ================================================================= */}
        {/* Footer                                                            */}
        {/* ================================================================= */}
        <footer
          style={{
            textAlign: 'center',
            paddingTop: '2rem',
            borderTop: '1px solid #e2e8f0',
            fontSize: '0.85rem',
            color: '#64748b',
          }}
        >
          <p style={{ margin: 0 }}>
            <strong>react-activity-grid</strong> is open source software released under the{' '}
            <a
              href="https://opensource.org/licenses/MIT"
              target="_blank"
              rel="noreferrer"
              style={{ color: '#2563eb', textDecoration: 'none' }}
            >
              MIT License
            </a>
            . Built with a developer-first philosophy.
          </p>
        </footer>
      </div>
    </div>
  );
}
