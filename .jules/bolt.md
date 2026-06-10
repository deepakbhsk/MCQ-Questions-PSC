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

## 2026-06-10 - Consolidating O(N) Derivations and Handler Stabilization

**Learning:**
1. **Single-Pass Memoization**: In components like `Quiz.tsx` that depend on a large array prop (`questions`), multiple separate `useMemo` hooks each performing their own O(N) filters/maps lead to redundant iterations. Consolidating these into a single `memoizedData` hook that populates multiple lookups in one pass significantly improves initialization and update performance.
2. **Set-Based Batch Operations**: Performing operations like `filter(q => !ids.includes(q.id))` in CRUD handlers is O(N*M). Converting the ID array to a `Set` and using `idsSet.has(q.id)` reduces this to O(N+M), which is critical as the dataset grows.
3. **Component Reference Stability**: Stabilizing all interaction handlers (`handleNext`, `handleAnswer`, etc.) via `useCallback` is essential when passing them to memoized children like `QuestionCard`. Without this, the children re-render on every parent state change (e.g., timer ticks or unrelated state updates), negating the benefits of `React.memo`.

**Action:**
- Audit heavy components for multiple `useMemo` blocks over the same collection and consolidate them.
- Always use `Set` for lookups in batch array filters.
- Ensure all function props passed to `React.memo` children are wrapped in `useCallback`.
