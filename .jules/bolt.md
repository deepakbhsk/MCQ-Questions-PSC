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

## 2025-05-16 - Algorithmic Efficiency and Component Hoisting

**Learning:**
1. **Single-Pass O(N) Pre-calculation**: In components that aggregate data from large arrays (like `Quiz.tsx` processing thousands of MCQs), performing multiple `filter`, `map`, and `sort` operations inline within the render method or separate helper functions is highly inefficient. Consolidating these into a single $O(N)$ pass within a `useMemo` hook to build a lookup mapping (`examsByLevel`) drastically reduces the computational overhead on every render.
2. **Component Hoisting**: Defining a component (like `ErrorBanner`) inside another component's render body or as a nested function within the same file causes React to treat it as a new component type on every render. This leads to the entire subtree being unmounted and remounted, losing state and causing significant performance jank. Hoisting it to the top level or outside the parent component prevents this.

**Action:**
- Audit render paths for multiple array iterations and consolidate into single-pass `useMemo` hooks.
- Ensure all component definitions are at the top level or hoisted outside of other components' render cycles.
