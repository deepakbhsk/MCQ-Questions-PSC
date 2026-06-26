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

## 2025-05-16 - Component Lifecycle & Algorithmic Optimization

**Learning:**
1. **Component Scoping**: Defining components (like `ErrorBanner`) inside a render function or another component causes them to be recreated on every render, forcing a full unmount/remount of the entire subtree. Moving these to module scope preserves component identity and enables effective memoization.
2. **Efficient Filtering**: Using `Array.prototype.includes` inside a `filter` loop results in O(N*M) complexity. Pre-calculating a `Set` for lookups reduces this to O(N+M), which is critical for smooth state updates when managing large datasets (like questions).

**Action:**
- Move all component definitions out of render functions.
- Prefer `Set` lookups for array filtering logic involving ID checks.
