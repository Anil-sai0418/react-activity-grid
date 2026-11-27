# Contributing to react-activity-grid

Thank you for your interest in contributing to `react-activity-grid`! We welcome contributions, bug reports, and suggestions from everyone.

---

## Code of Conduct

By participating in this project, you agree to abide by our [Code of Conduct](./CODE_OF_CONDUCT.md).

---

## Development Setup

1. Fork and clone the repository:
   ```bash
   git clone https://github.com/<your-username>/react-activity-grid.git
   cd react-activity-grid
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the interactive demo playground:
   ```bash
   npm run dev
   ```

4. Run tests:
   ```bash
   npm test
   ```

5. Typecheck and build:
   ```bash
   npm run typecheck
   npm run build
   ```

---

## Pull Request Guidelines

1. **Create a branch**:
   ```bash
   git checkout -b feature/my-new-feature
   # or
   git checkout -b fix/issue-description
   ```

2. **Ensure tests pass**:
   Add unit tests for any new features or bug fixes. Run:
   ```bash
   npm run test:coverage
   ```

3. **Verify strict typing**:
   No `any` types unless strictly necessary and documented.
   ```bash
   npm run typecheck
   ```

4. **Commit messages**:
   Follow conventional commits:
   - `feat: add vertical calendar orientation option`
   - `fix: correct month label position on leap years`
   - `docs: update props documentation table`
   - `test: add edge cases for empty activity arrays`

---

## Reporting Issues

- Use the GitHub Issue Tracker to report bugs or request features.
- Please provide a minimal reproduction code snippet or link when filing bug reports.
