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

## 2025-05-16 - Optimizing App Lifecycle and Expensive List Calculations

**Learning:**
1. **Component Hoisting**: Defining a component (like `ErrorBanner`) inside a render function or another component's body is a performance killer. React treats it as a new component type on every render, forcing a full unmount/remount of the entire subtree. Hoisting it outside and using `React.memo` ensures it only updates when its props change.
2. **Top-Level useMemo for Views**: In complex view components like `Quiz.tsx`, O(N) operations (filtering, mapping, sorting) that prepare data for specific sub-views should be memoized at the top level. This prevents expensive recalculations during unrelated state updates (like navigation key changes or sync status updates).
3. **Memoization Stability**: `React.memo` on a child is only effective if the parent provides stable function references via `useCallback` and stable objects via `useMemo`.

**Action:**
- Audit `render` methods for inline component definitions and hoist them.
- Identify O(N) data transformations in sub-render functions and move them to top-level `useMemo` hooks.
- Ensure the "Memoization Triad" (Memoized Child + Stable Props + Stable Handlers) is complete for all major view components.
