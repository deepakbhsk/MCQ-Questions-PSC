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

## 2025-05-16 - Algorithmic and Component Lifecycle Optimizations

**Learning:**
1. **Hoisting Components**: Defining a functional component inside another component's render body (or function called during render) is a performance disaster. React treats it as a new component type on every render, causing the entire subtree to unmount and remount. Hoisting these to the top level or separate files is essential.
2. **Collection Lookups in Filters**: Using `array.includes()` inside an `array.filter()` creates $O(N \times M)$ complexity. Converting the lookup array to a `Set` before filtering reduces this to $O(N + M)$, which is critical for batch operations on large datasets.
3. **Memoization of Derivations**: When rendering lists from a large dataset, pre-calculating mappings (like counts per category) in an $O(N)$ `useMemo` pass is significantly faster than performing $O(N)$ scans inside each list item's render path ($O(N \times M)$).

**Action:**
- Audit root components for inline component definitions and hoist them.
- Always use `Set` for lookups in filters when dealing with batch deletions or updates.
- Replace redundant filtering in render loops with memoized mappings.
