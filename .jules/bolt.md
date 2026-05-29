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

## 2025-05-15 - Single-Pass Data Derivation for UI Performance
**Learning:** Consolidating multiple O(N) or O(N*M) scans of a large question array into a single-pass useMemo hook provides massive UI responsiveness gains. Pre-calculating grouped and sorted sets once per data-change cycle eliminates redundant filtering in nested map iterations (e.g., Level > Exam > Set).
**Action:** Always look for patterns where questions.filter(...).map(...) is used in sub-views and move that logic into a consolidated useMemo object that provides O(1) lookups.

## 2025-05-15 - React Component Definition Anti-pattern
**Learning:** Defining a component (like ErrorBanner) inside a render function or another component's body is a major performance bottleneck. It causes React to treat the component as a new type on every render, forcing a full unmount and remount of the entire subtree, losing state and breaking animations.
**Action:** Keep component definitions at the top level or in separate files, and use React.memo paired with useCallback for props to maintain stable identities.
