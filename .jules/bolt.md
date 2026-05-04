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

## 2026-05-04 - Consolidating O(N) Data Aggregation in Quiz Views

**Learning:**
1. **Redundant O(N) Passes**: In views with complex hierarchies (like levels -> exams -> sets), performing O(N) filters or O(N x M) mapping inside render functions leads to significant frame drops as the 'questions' array grows. Consolidating these into a single O(N) useMemo hook that pre-calculates all necessary metadata (counts, sorted lists) drastically improves interaction responsiveness.
2. **Stable Handler Chain**: Memoizing a top-level component like Quiz is only effective if all event handlers passed to deep children (QuestionCard, ScoreScreen) are also stabilized with useCallback. Using functional state updates (setState(prev => ...)) within these handlers further reduces dependency array churn.

**Action:**
- Audit render functions for .filter(), .map(), or .sort() calls on large data arrays and move them to a consolidated useMemo aggregation hook.
- Ensure the "Memoization Triad" is complete: React.memo for the component, useMemo for derived data, and useCallback for all stable event handlers.
