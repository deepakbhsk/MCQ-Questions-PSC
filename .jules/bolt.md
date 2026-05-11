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

## 2025-05-16 - Algorithmic and Structural Optimization

**Learning:**
1. **O(N) Single-Pass Derivation**: Redundant `filter` and `map` operations inside render loops (e.g., `questions.filter(...).map(...)`) create O(N*M) bottlenecks. Pre-calculating a structured mapping (like `examsByLevel`) in a single $O(N)$ pass via `useMemo` provides $O(1)$ lookups during render, significantly improving UI responsiveness.
2. **Subtree Preservation via Hoisting**: Defining a component (like `ErrorBanner`) inside another component's render function (or as a local helper within the render body) causes React to see a "new" component type on every render. This triggers a full unmount and remount of that entire subtree. Hoisting the component outside the parent ensures it maintains its identity across renders.
3. **Functional State vs. Synchronous Reads**: Accessing `localStorage` synchronously within state handlers (e.g., `[...getStoredQuestions(), newQ]`) is expensive. Using functional state updates (`setQuestions(prev => ...)`) keeps the "source of truth" in memory and avoids blocking the main thread with redundant I/O.

**Action:**
- Replace nested or repeated array operations with single-pass `useMemo` derivations.
- Always hoist local component helpers outside the parent component.
- Prioritize functional state updates over procedural logic that reads from storage.
