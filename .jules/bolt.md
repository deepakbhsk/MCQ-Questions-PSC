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

## 2025-05-16 - Centralized State Persistence and Stable References

**Learning:**
1. **Centralized Persistence**: In `App.tsx`, manually calling `localStorage.setItem` in every CRUD handler is inefficient and prone to errors. Centralizing this into a single `useEffect` that monitors the `questions` state (guarded by an `isInitializedRef`) ensures that persistence happens exactly when needed and state updaters remain pure.
2. **Callback Stability in Complex Views**: For heavy components like `Quiz.tsx`, stabilizing all interaction handlers with `useCallback` is critical. When these handlers are passed to memoized children like `QuestionCard`, even a single unstable reference can trigger expensive re-renders of the entire subtree.
3. **Pure State Updaters**: Refactoring CRUD handlers to use functional state updates (`setQuestions(prev => ... )`) allows removing the `questions` array from the `useCallback` dependency array, maximizing the stability of the function identity.

**Action:**
- Use `isInitializedRef` to guard `localStorage` sync effects in root components.
- Audit all handlers passed to memoized children for `useCallback` coverage.
- Prefer functional state updates to minimize hook dependencies.
