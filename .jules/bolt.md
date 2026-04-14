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

## 2025-05-16 - Root Component Optimization and O(N) Reductions

**Learning:**
1. **Component Hoisting**: Defining a component (like `ErrorBanner`) inside the render body of a parent (like `App.tsx`) is a major performance killer. React treats it as a brand-new component type on every render, forcing a full unmount and remount. Hoisting it and using `React.memo` ensures stable component identity.
2. **Set vs Array for Filtering**: Using `.includes()` inside a `.filter()` creates an O(N * M) bottleneck. Converting the "to-be-removed" list into a `Set` before filtering reduces this to O(N + M), which is critical for batch operations on large datasets.
3. **Render-phase List Computations**: Lists derived from large state arrays (like `questions`) via `.filter().map().sort()` should always be wrapped in `useMemo`. Even if the component itself is small, these O(N log N) operations add up in high-frequency re-renders.

**Action:**
- Audit root-level components for nested component definitions and hoist them immediately.
- Always use `Set` for membership checks during batch filtering or deletion.
- Memoize any list transformations that involve `.sort()` or multiple iterations.
