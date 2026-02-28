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

## 2025-05-16 - Root Component Stability and Persistence Patterns

**Learning:**
1. **Callback Stability with Refs**: In root components with complex async logic (like synchronization), using `useRef` for status flags (e.g., `syncStatusRef`) allows callbacks like `processSyncQueue` to be stable across renders without needing the status itself in the dependency array. This prevents a cascade of re-renders across the entire application.
2. **Functional State vs. Redundant I/O**: Refactoring CRUD operations to use functional state updates (`setQuestions(prev => ...)`) eliminates the need for expensive synchronous `localStorage.getItem` and `JSON.parse` (O(N) I/O) on every modification.
3. **Decoupled Persistence**: Moving `localStorage` persistence to a dedicated `useEffect` that watches the state (guarded by a `isDataLoaded` flag) is significantly cleaner than calling persistence helpers inside state updaters. It avoids nested side-effects and ensures the UI remains the single source of truth.
4. **Render-Phase Component Definition**: Defining components like `ErrorBanner` inside a render function is a major performance killer. It causes the component to be re-created on every render, leading to full unmounts and remounts of its subtree. Moving these to top-level memoized variables or components is essential.

**Action:**
- Use `useRef` to stabilize core logic callbacks that depend on frequently changing status flags.
- Prefer functional state updates to avoid unnecessary synchronous I/O.
- Centralize state persistence in specialized `useEffect` hooks.
- Audit render functions for nested component/UI-block definitions and extract them.
