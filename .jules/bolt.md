# Bolt's Journal - Critical Learnings

## 2025-05-15 - Optimizing Component Lifecycle and Re-renders

**Learning:**
1. **Timer Isolation**: High-frequency state updates (like a 1s timer) in a root or near-root component (like `Quiz.tsx`) cause massive performance degradation as the entire subtree (including heavy components like `QuestionCard` with LaTeX/KaTeX) re-renders every second. Localizing this logic into a small, isolated `Timer` component eliminates this overhead.
2. **useMemo Side-Effects**: Calling state setters (e.g., `setOpenFolders`) inside `useMemo` is a major anti-pattern. It triggers redundant render cycles and violates the purity expected by React. Moving these to `useEffect` or handling them via render-phase state updates is significantly more efficient.
3. **Selective Memoization**: Components used in large lists (`Icon`, `QuestionList`) or those performing expensive computations (`QuestionCard` with regex/KaTeX) should always be memoized with `React.memo`. This must be paired with `useCallback` for any function props passed from parents to ensure stable references.
4. **Component Extraction**: Defining components inside another component's render function (or body) causes them to be recreated on every render, leading to full unmounting and remounting of the entire subtree. Moving such components to the module scope preserves state and improves performance significantly.
5. **UI Responsiveness with useDeferredValue**: For heavy operations triggered by user input (like filtering/grouping large lists), using `useDeferredValue` allows React to prioritize the input field's responsiveness while deferring the expensive computation to a lower-priority render.

**Action:**
- Always look for high-frequency state updates and isolate them.
- Audit `useMemo` blocks for side-effects and refactor to `useEffect`.
- Implement a "Memoization Triad": `React.memo` for child, `useMemo` for complex props, and `useCallback` for function props.
- Ensure all functional components are defined at the module scope.
- Use `useDeferredValue` to decouple high-priority UI updates from expensive derived state calculations.
