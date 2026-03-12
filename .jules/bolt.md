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

## 2025-05-16 - Performance-First State and Component Patterns

**Learning:**
1. **Component Definition Anti-pattern**: Defining a component (e.g., `ErrorBanner`) inside the render function of another component (e.g., `App`) is a major performance killer. React treats it as a new component type on every render, triggering full unmount/remount cycles. Hoisting it to the top level and using `React.memo` is the correct approach.
2. **Pure State Updaters vs. I/O**: Performing synchronous I/O (like `localStorage.getItem/setItem`) inside event handlers or state updaters is inefficient. Centralizing synchronization into a dedicated `useEffect` with an `isInitialized` guard keeps handlers fast and ensures state transitions are pure.
3. **Batch Operation Complexity**: Using `Array.prototype.includes` inside a filter for batch deletions results in $O(N \times M)$ complexity. Converting the deletion list to a `Set` and using `.has()` reduces this to $O(N + M)$, which is significantly faster for large datasets.
4. **Stable Reference Triangulation**: To effectively use `React.memo` on heavy components (like `QuestionCard`), parent callbacks must be stable. Combining `useCallback` with functional state updates (e.g., `setX(prev => ...)` instead of `setX(x)`) eliminates the need for the state itself in the dependency array, maximizing reference stability.

**Action:**
- Never define components inside render functions.
- Prefer functional state updates to eliminate unnecessary dependencies in `useCallback`.
- Use `Set` for batch lookup operations in filters.
- Localize side effects (like storage sync) in `useEffect` rather than handlers.
