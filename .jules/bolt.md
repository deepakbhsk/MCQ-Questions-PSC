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

## 2026-06-19 - Single-Pass Data Derivation & Interaction Stabilization

**Learning:**
1. **Consolidated O(N) Derivation**: In data-heavy components like `Quiz.tsx`, performing separate `useMemo` passes for different UI derivations (exam lists, topic hierarchies, etc.) leads to redundant O(N) scans. Consolidating all derivations into a single O(N) pass within one `useMemo` hook is significantly more efficient.
2. **Pre-sorting & Pre-indexing**: Moving sorting (`localeCompare`) and indexing (grouped Maps) into the `useMemo` pass eliminates O(M log M) and O(N) operations from the render path, enabling O(1) or O(M) lookups during navigation.
3. **Pure Updaters**: React state updater functions (e.g., in `useState`) must remain pure. Side effects like `window.scrollTo` or calling other state setters (`handleSubmit`) must be kept in the handler body to avoid unpredictable behavior in Concurrent Mode.
4. **Stable Handler Triad**: For components wrapped in `React.memo`, ensuring all passed handlers use `useCallback` with correctly minimized dependency arrays is critical to maintaining memoization benefits across high-frequency updates (like timers).

**Action:**
- Consolidate multiple O(N) scans into a single `useMemo` object.
- Pre-calculate sorted lists and lookup Maps during data derivation.
- Keep state updaters pure; move side effects to the main handler body.
