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

## 2025-05-16 - State Update Purity and Side-Effects

**Learning:**
1. **Functional Updater Side-Effects**: Triggering other state updates or non-UI side effects (like `window.scrollTo`) inside a functional state updater (`setState(prev => { ... })`) is a React anti-pattern. Updaters must remain pure.
2. **Centralized Side-Effects**: Using `useEffect` to handle side-effects triggered by state transitions (e.g., scrolling to top when a view or question index changes) leads to cleaner, more predictable event handlers and enables better `useCallback` stabilization.
3. **Memoized Scoring**: Instead of storing quiz results in state during a submit handler, deriving them via `useMemo` from the `userAnswers` object ensures they are always up-to-date and reduces the number of state variables to manage.

**Action:**
- Keep state updaters pure. Move all side effects and secondary state updates out of them.
- Use `useEffect` for common UI side effects like scrolling or focus management.
- Prefer `useMemo` for deriving state from other state (like scores from answers).
