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

## 2025-05-16 - Consolidated Single-Pass Memoization

**Learning:**
Performing multiple O(N) operations (filtering, mapping, sorting) in separate hooks or render functions leads to redundant work and slower UI transitions. Consolidating these into a single O(N) pass within a unified `useMemo` hook significantly improves performance. Pre-calculating nested lookup structures (e.g., Level -> Exam -> Set) transforms expensive O(N) operations in interaction handlers into O(1) or O(M) lookups, providing a snappier user experience even as the dataset grows.

**Action:**
Identify components performing multiple disjointed operations on the same large array. Refactor them to use a single-pass memoized data structure that provides all necessary derived state at once.
