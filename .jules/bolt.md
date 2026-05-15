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

## 2025-05-16 - Algorithmic Optimization and Nested Component Anti-patterns

**Learning:**
1. **O(N) vs O(N*M)**: In dashboard-style views, filtering a large array (questions) multiple times within a map loop (exams) creates an (N \times M)$ bottleneck. Pre-calculating a lookup map in a single (N)$ pass using `useMemo` reduces render complexity significantly as the dataset grows.
2. **Component Hoisting**: Defining components inside other components (e.g., `const ErrorBanner = () => ...`) is a major performance anti-pattern. React treats it as a new component type on every render, forcing a full unmount and remount of that subtree. Converting these to JSX elements or hoisting them outside the parent component preserves the component's identity across renders.
3. **Reference Stability**: Even simple derivations like `const isAdmin = user.email === ADMIN` should be memoized with `useMemo` if they are passed as props to memoized children (like `Header`). A stable primitive reference ensures that `React.memo` on the child can actually skip renders.

**Action:**
- Replace nested filtering/sorting in UI loops with pre-calculated memoized lookup tables.
- Audit the codebase for components defined within render functions and refactor them to JSX variables or hoisted components.
- Ensure all props passed to memoized components are themselves memoized or stable.
