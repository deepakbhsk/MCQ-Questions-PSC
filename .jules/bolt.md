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

## 2025-06-14 - Single-Pass Data Indexing for UI Performance

**Learning:**
1. **Consolidated Indexing**: In components that consume large arrays (like `questions`), performing multiple O(N) operations (filtering, mapping, sorting) across different `useMemo` hooks or during render is inefficient. Consolidating all data derivations into a single O(N) pass and storing the results in indexed maps (e.g., `level|examName` -> `Question[]`) transforms subsequent UI interactions into O(1) lookups.
2. **Stable Interaction Pattern**: For high-performance quiz/list views, stabilizing interaction handlers with `useCallback` and functional state updates is critical. This prevents the "re-render cascade" where a small state update (like answering a question) triggers a full subtree re-render because function references changed.

**Action:**
- When dealing with large datasets, prefer a single-pass `useMemo` that builds all required lookup tables at once.
- Always stabilize handlers in parent components when children are memoized.
