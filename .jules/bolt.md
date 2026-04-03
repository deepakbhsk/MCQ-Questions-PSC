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

## 2025-05-15 - Root Component Stabilization and Hoisting

**Learning:**
1. **Hoisting for Stability**: Defining components inside the render body of another component (e.g., `ErrorBanner` inside `App`) is a major performance anti-pattern. React treats it as a new component type on every render, forcing a full unmount/remount cycle of the entire subtree. Hoisting these to the top-level scope (paired with `React.memo`) ensures stable identity and efficient updates.
2. **Handler Hoisting vs Reference Stability**: While hoisting pure utilities (like `processLatex`) is good for memory, stabilizing event handlers via `useCallback` at the root level is critical for preventing "memoization leakage" where a single unstable function prop invalidates `React.memo` for an entire branch of the VDOM.
3. **Pure State Updaters**: Using functional state updates (`setAnswers(prev => ... )`) allows removing large state objects from `useCallback` dependency arrays, significantly increasing the stability of function references throughout the app lifecycle.

**Action:**
- Audit root-level components for inline component definitions and hoist them.
- Ensure all major view components (`Quiz`, `Header`, `ScoreScreen`) are memoized and receive stable callback references.
- Leverage functional state updates to minimize `useCallback` dependencies.
