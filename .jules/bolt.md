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

## 2025-05-22 - Stabilizing Root Component and Prop Drilling

**Learning:**
1. **Component Hoisting**: Defining components (like `ErrorBanner`) inside the render cycle of another component is a major performance killer. It forces React to treat the component as a new type on every render, triggering full unmount/remount cycles. Hoisting them to the top level and using `React.memo` ensures they only re-render when their data actually changes.
2. **Lazy State Initialization**: Using a functional initializer for state that depends on `localStorage` (like `isDarkMode`) eliminates the "double-render" on mount and prevents UI flickering by applying side effects (like adding CSS classes to `<html>`) before the first paint.
3. **Stable Reference Chain**: `React.memo` on child components is only effective if all function props are stabilized with `useCallback`. A single unstable reference in a prop list can invalidate memoization for the entire subtree.

**Action:**
- Audit for components defined within render functions and hoist them.
- Use functional initializers for state derived from external APIs or storage.
- Ensure a complete chain of `useCallback` and `React.memo` for all props passed to heavy components like `Quiz` or `Header`.
