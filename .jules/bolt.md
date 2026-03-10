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

## 2026-03-10 - Component Definition and Hook Placement Hygiene

**Learning:**
1. **Definition Outside Render**: Defining a component inside the body of another component's render function (even inside helper functions like `renderContent`) is a critical performance error. React treats it as a brand-new component type on every render, leading to full unmount/remount cycles of the entire subtree.
2. **Hook Execution Context**: Hooks like `useCallback` must be defined at the top level of the component. Defining them inside helper functions like `renderContent` violates the Rules of Hooks (they must be called in the same order on every render) and ensures they are recreated every time the helper is called, defeating the purpose of memoization.
3. **Pure State Updaters**: React state updater functions (e.g., `setQuestions(prev => ...)`) must remain pure. Side effects like `window.scrollTo` or `localStorage.setItem` must be moved to the handler body or a `useEffect` to ensure correct state transitions and predictable behavior.

**Action:**
- Always define sub-components outside the main component's body.
- Ensure all hooks are at the absolute top level of the functional component.
- Keep state updaters pure; use `useEffect` for synchronization and persistence side effects.
