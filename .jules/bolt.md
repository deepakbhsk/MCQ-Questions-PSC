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

## 2026-05-22 - Data Derivation Consolidation in Quiz.tsx

**Learning:**
Consolidating multiple O(N) data derivations (filtering, mapping, and sorting) into a single-pass `useMemo` block significantly reduces the overhead during render cycles and view transitions. By pre-calculating even the nested structures (like exam sets and topic hierarchies) and sorting them during the memoization phase, event handlers can be reduced to O(1) lookups, providing a "snappy" navigation experience.

**Action:**
When a component depends on complex transformations of a large dataset (like a list of questions), audit all render-phase filters and sorts. Move them into a single consolidated `useMemo` that produces a "view-ready" data object.
