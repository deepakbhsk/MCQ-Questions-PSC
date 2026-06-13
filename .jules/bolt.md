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

## 2025-06-13 - Consolidating O(N) Data Derivations

**Learning:**
1. **Single-Pass Derivation**: In complex components like `Quiz.tsx`, performing multiple O(N) scans (filtering, mapping, sorting) on a large dataset (like `questions`) across different render paths and interaction handlers creates significant cumulative overhead. Consolidating these into a single O(N) pass within a `useMemo` hook to build optimized lookup maps (O(1) access) and pre-sorted lists is far more efficient.
2. **Referential Stability for Interaction**: Stabilizing all interaction handlers with `useCallback` is essential when the component is memoized or passes handlers to memoized children. This prevents "prop drilling" re-renders even when the underlying data hasn't changed.
3. **Composite Keys for Memoization Maps**: When building lookup maps for multi-level hierarchies (e.g., Level -> Exam -> Set), using composite string keys (e.g., `level|exam|prefix`) allows for O(1) lookup in flat maps, avoiding nested Map overhead and simplifying the retrieval logic.

**Action:**
- Audit components for redundant array iterations (`filter`, `map`, `sort`) on the same dataset.
- Implement a "Mega-Memo" hook to pre-calculate all derived UI state in one pass.
- Pair `useMemo` for data with `useCallback` for handlers and `React.memo` for the component export.
