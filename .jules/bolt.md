# Bolt's Journal - Critical Learnings

## 2025-05-15 - Optimizing Component Lifecycle and Re-renders

**Learning:**
1. **Timer Isolation**: High-frequency state updates (like a 1s timer) in a root or near-root component (like `Quiz.tsx`) cause massive performance degradation as the entire subtree (including heavy components like `QuestionCard` with LaTeX/KaTeX) re-renders every second. Localizing this logic into a small, isolated `Timer` component eliminates this overhead.
2. **useMemo Side-Effects**: Calling state setters (e.g., `setOpenFolders`) inside `useMemo` is a major anti-pattern. It triggers redundant render cycles and violates the purity expected by React. Moving these to `useEffect` or handling them via render-phase state updates is significantly more efficient.
3. **Selective Memoization**: Components used in large lists (`Icon`, `QuestionList`) or those performing expensive computations (`QuestionCard` with regex/KaTeX) should always be memoized with `React.memo`. This must be paired with `useCallback` for any function props passed from parents to ensure stable references.

**Action:**
- Always look for high-frequency state updates and isolate them.
- Audit `useMemo` blocks for side-effects and refactor to `useEffect`.
- Implement a "Memoization Triad": `React.memo` for child, `useMemo` for complex props, and `useCallback` for function props.

## 2025-05-16 - Synchronizing State and Local Storage

**Learning:**
1. **Redundant I/O in Handlers**: Performing synchronous `localStorage` reads/writes inside event handlers (like CRUD operations) is a major performance bottleneck, especially as the data size (N) grows. State updates should be functional (`setQs(prev => ...)`) to avoid needing the "current" state from storage.
2. **Initialization Safety**: When syncing state to `localStorage` via `useEffect`, an `isInitializedRef` is critical. Without it, the initial empty state of the application might overwrite and wipe out the existing persistent data in `localStorage` before the first fetch (from storage or server) completes.
3. **Internal Component Definitions**: Defining components (like `ErrorBanner`) inside the render body of another component is an anti-pattern that forces React to destroy and recreate the entire component tree on every parent render, losing state and causing significant jank.

**Action:**
- Refactor state-to-storage sync into a centralized `useEffect` guarded by an `isInitializedRef`.
- Use functional state updates for all operations to eliminate redundant storage reads.
- Hoist all component definitions to the top level or separate files.
- Hoist pure utility functions (regex, string processing) outside component bodies to avoid redundant re-allocations.
