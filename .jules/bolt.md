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

## 2025-05-22 - Component Definition Locations & Stabilization

**Learning:**
1. **Module Scope Components**: Defining a component inside another component's render function (even inside `useMemo`) causes the child to be unmounted and remounted on every parent render because the component reference changes. Hoisting these to the module scope and passing necessary state as props is essential for performance.
2. **Helper Function Hoisting**: Small utility functions used within components (like string processors or JSX generators) should be hoisted to the module scope to avoid recreation on every render, especially in high-frequency update scenarios.
3. **Reference Stability**: When using `React.memo`, it's critical to ensure all props have stable references. Using functional updates in `useState` setters within `useCallback` (e.g., `setVal(prev => ...)` instead of `setVal(val)`) allows removing the state from the dependency array, making the callback reference stable across renders.

**Action:**
- Audit `App.tsx` and main containers for nested component definitions.
- Hoist non-hook-dependent helpers to module scope.
- Prioritize functional state updates in `useCallback` to minimize dependencies.
