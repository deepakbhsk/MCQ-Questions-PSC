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

## 2025-05-16 - Single-Pass Data Derivation

**Learning:**
In components like `Quiz.tsx` that drive complex hierarchies (Level > Exam > Set > Topic), multiple O(N) `useMemo` hooks or inline filter/map/sort operations create significant overhead. Consolidating these into a single O(N) pass using a unified `memoizedData` object is much more efficient. This allows for O(1) lookups during the render phase and keeps UI transitions lightning fast as the dataset grows.

**Action:**
- Identify components with multiple O(N) scans of the same array.
- Refactor into a single `useMemo` block that populates all required mappings/counts/sorted lists in one loop.
- Use pre-calculated sorted arrays for navigation lists to avoid calling `.sort()` during render.
