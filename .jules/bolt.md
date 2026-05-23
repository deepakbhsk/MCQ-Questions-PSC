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

## 2025-05-20 - Component Definition and Algorithmic Efficiency

**Learning:**
1. **Definition Placement**: Defining components (like `ErrorBanner`) within another component's render body or helper functions is a "silent killer." It forces React to create a new component type every render, causing a complete unmount/remount of the subtree, losing state and breaking animations. Always move these definitions to the top level or separate files.
2. **Stable Handlers**: `React.memo` is only as good as the props it receives. If handlers like `onSignOut` or `onToggleTheme` aren't wrapped in `useCallback`, the memoized component will still re-render on every parent update because the function reference changes.
3. **Set-based Filtering**: For batch operations (like `deleteQuestions`), using `Array.includes` inside a `filter` is O(N*M). Converting the ID list to a `Set` first reduces this to O(N+M), which is essential as the question bank grows.

**Action:**
- Audit `App.tsx` and large components for inline component definitions.
- Ensure all functions passed to `Header` or other top-level memoized components are wrapped in `useCallback`.
- Prefer `Set` over `Array` for lookup-heavy filtering logic.
