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

## 2025-05-16 - Efficient List Processing with Deferred Values

**Learning:**
1. **Deferred Search Filtering**: In large lists, filtering on every keystroke can block the main thread and degrade input responsiveness. Using `useDeferredValue` allows React to prioritize the input state update and defer the expensive filtering/rendering of the list until the browser is idle.
2. **Single-Pass Data Transformation**: Transforming data (e.g., grouping and counting) inside `useMemo` should be done in a single pass whenever possible. Performing additional $O(N)$ filter operations inside a `map` or render loop for every group adds significant constant-factor overhead.
3. **PR Purity**: Unrelated "quick fixes" (like suppressing TypeScript errors with `as any`) should be avoided in performance PRs to maintain high code quality and follow the principle of least surprise during review.

**Action:**
- Use `useDeferredValue` for search terms in high-frequency input components.
- Combine grouping, counting, and derived statistics into a single iteration within `useMemo`.
