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

## 2025-05-16 - Stable Callbacks and Component Hoisting

**Learning:**
1. **Component Hoisting**: Defining a React component inside another component's render function is a major performance anti-pattern. React treats the inner component as a new type on every render of the parent, causing it to completely unmount and remount (destroying DOM nodes and state) rather than performing a surgical update. Hoisting the component definition outside the parent scope is essential.
2. **Stable References for Memoization**: `React.memo` only prevents re-renders if the props are shallowly equal. Passing inline functions or objects as props to a memoized component defeats the purpose of memoization. Using `useCallback` (with stable dependency arrays) is critical for ensuring that child components only re-render when they truly need to.
3. **Utility Logic Centralization**: Hoisting pure logic (like LaTeX processing or regex-based formatting) out of the component lifecycle or into shared utility files reduces redundant function allocations and memory overhead, especially for logic used in multiple places or in high-frequency render paths.

**Action:**
- Audit root and container components for nested component definitions and hoist them.
- Pair `React.memo` on children with `useCallback` on the parent's event handlers.
- Use functional state updates (`setState(prev => ...)`) to keep `useCallback` dependency arrays minimal and stable.
- Centralize shared pure functions in `lib/utils.tsx`.
