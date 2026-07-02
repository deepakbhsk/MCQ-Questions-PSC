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

## 2026-07-02 - Render Stability and Algorithmic Optimization

**Learning:**
1. **Component Hoisting**: Defining a component (like `ErrorBanner`) inside a render function is a significant performance anti-pattern as it forces a full unmount and remount of the entire subtree on every parent render. Hoisting it to the module scope and using `React.memo` is essential.
2. **Handler Stabilization**: Memoizing components like `Header` is ineffective if the event handlers passed to them (e.g., `toggleTheme`, `handleSignOut`) are recreated on every render. `useCallback` is required for all props passed to memoized children.
3. **Set-based Filtering**: Replacing array `.includes()` with `Set.has()` in filtering logic (like `deleteQuestions`) provides a clear (N \cdot M)$ to (N + M)$ optimization, which is particularly beneficial for batch data operations.

**Action:**
- Audit codebase for "nested component" anti-patterns.
- Ensure all props passed to `React.memo`-wrapped components are stabilized.
- Use `Set` for lookups in filtering/deletion logic.
