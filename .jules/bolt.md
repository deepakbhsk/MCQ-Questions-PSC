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

## 2025-05-16 - Memoizing Derived Data in Heavy Components

**Learning:**
Large functional components (like `Quiz.tsx`) that use helper functions to compute UI segments often hide expensive O(N) data transformations (filtering, sorting, mapping) within those helpers. Since these helpers are called on every render, they can cause significant lag during state transitions (e.g., navigating between views), even if the underlying data hasn't changed.

**Action:**
- Audit render helper functions (e.g., `renderLevelView`, `renderExamView`) for embedded logic that derives new arrays or objects from props.
- Lift these derivations into `useMemo` at the component's top level to ensure they are only recalculated when their specific source data changes.
- Pair this with `React.memo` on the component itself to maximize the benefit of stable derived data.
