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

## 2025-05-15 - Stabilizing Component Props and Hoisting Components

**Learning:**
1. **Hoisting Render-Phase Components**: Defining components inside another component's render body (e.g., `ErrorBanner` inside `App`) is a significant performance anti-pattern. It forces React to treat the component as a new type on every render, causing full unmount/remount cycles. Hoisting these to the module level and using `React.memo` is the correct fix.
2. **Algorithmic Batch Operations**: Using `includes` inside a `filter` loop for batch deletions results in (N \times M)$ complexity. Converting the deletion list to a `Set` and using `has` reduces this to (N + M)$, which is critical for large datasets.
3. **Reference Stability for Heavy Children**: When passing many callbacks to a memoized, heavy component (like `QuestionCard`), all handlers must be wrapped in `useCallback`. Even one unstable prop reference can negate the benefits of `React.memo`.

**Action:**
- Audit codebase for "components-inside-components" and hoist them.
- Always prefer `Set` for batch lookups in data-heavy loops.
- Use the "Triad of Stability": `React.memo` on child, `useCallback` on functions, and functional state updates to minimize dependencies.
