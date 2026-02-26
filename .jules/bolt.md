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

## 2025-02-26 - Root-Level Optimization and Component Stability

**Learning:**
1. **Remounting Anti-pattern**: Defining a component (like `ErrorBanner`) inside a render function (like `renderContent`) is a performance killer. It forces React to destroy and recreate the entire component tree on every render of the parent, losing all state and DOM history. Always define components at the top level.
2. **App Shell Stability**: When using background synchronization or global state (like theme), the root `App` component re-renders frequently. Without `React.memo` on the primary view components (`Header`, `Quiz`, `ScoreScreen`) and `useCallback` on their handlers, the entire application subtree re-renders unnecessarily, leading to high CPU usage and "janky" interactions.

**Action:**
- Extract inner component definitions to the top level.
- Stabilize the App Shell with the Memoization Triad to shield heavy subtrees from global state fluctuations.
