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

## 2025-05-16 - Consolidated Data Derivations in Quiz component
**Learning:** In data-heavy components like `Quiz.tsx` that manage large arrays of questions, performing multiple O(N) passes (filtering, mapping, sorting) inside the render body or separate `useMemo` hooks leads to redundant computation and slower navigation. Consolidating these into a single-pass `useMemo` hook that builds multiple lookup tables (O(1) access) significantly improves UI responsiveness.
**Action:** Always audit for multiple `useMemo` or inline derivations that traverse the same primary dataset and consolidate them into a single-pass derivation object.

## 2025-05-16 - Nested Component Definition Anti-pattern
**Learning:** Defining a component (like `ErrorBanner`) inside another component's render function or logic block causes the nested component to be redeclared on every render of the parent. This forces React to unmount and remount the entire subtree, losing state and destroying performance.
**Action:** Extract nested components to the top level (outside the parent component) and use `React.memo` with stabilized props to ensure optimal reconciliation.
