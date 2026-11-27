# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.1.0] - 2026-11-20

### Added
- Initial public release of `react-activity-grid`.
- Developer-first styling philosophy: control appearance via standard CSS custom properties (`--activity-level-0` through `4`, sizing, spacing, and tooltips).
- Core calendar generation engine (`generateCalendar`) supporting UTC dates, leap years, and flexible week start days (Sunday or Monday).
- Multi-strategy activity intensity calculator: explicit cutoffs, linear divisions, dynamic statistical quartiles, and custom resolver callbacks.
- WAI-ARIA compliant React heatmap component (`<ActivityGrid />`) with valid 7-weekday row grid semantics.
- Full roving tabindex keyboard navigation (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, `Home`, `End`, `Ctrl/Cmd+Home`, `Ctrl/Cmd+End`).
- Native HTML `<button>` semantics for clean Enter/Space keyboard activation.
- Viewport-synchronized floating tooltips with scroll and resize tracking and automatic lifecycle cleanup.
- Subcomponents for modular composition: `<ActivityHeader />`, `<ActivityBody />`, `<ActivityCell />`, `<ActivityFooter />`, `<ActivityTooltip />`.
- Custom color palette support via `colorPalette` prop and CSS custom properties (`--activity-level-*`).
- Interactive hover tooltips with custom content support via `renderTooltip`.
- Dual ESM (`dist/index.js`) and CommonJS (`dist/index.cjs`) library bundles with bundled TypeScript declarations (`dist/index.d.ts`) and CSS subpath export (`dist/styles.css`).
- Zero runtime dependencies (`dependencies: {}`) and broad React compatibility (`>=16.8.0 || >=17.0.0 || >=18.0.0 || >=19.0.0`).
