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

## 2026-02-23 - Eliminating Inline Component Remounts

**Learning:**
1. **Inline Component Anti-pattern**: Defining a component (like `ErrorBanner`) inside a render function or another component's body causes it to be recreated on every render. To React, this looks like a different component type, forcing a full unmount and remount of the entire subtree.
2. **Global Handler Stability**: Global event handlers (like `toggleTheme` or `handleSignOut`) that are passed through multiple layers of the component tree should always be stabilized with `useCallback` to prevent cascading re-renders in memoized child components.

**Action:**
- Extract all inline-defined components to the top level and wrap them in `React.memo`.
- Audit root-level handlers and stabilize them with `useCallback` before they are passed as props.
