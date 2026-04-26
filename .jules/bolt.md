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

## 2026-04-26 - Algorithmic and Memoization Overhaul in Quiz.tsx
**Learning:** Rendering complex views like the Exam Level selection was performing O(N * E) work (where N is total questions and E is number of exams) inside the render loop. High-frequency state updates from the quiz timer were triggering these expensive computations even when unrelated to the view. Stabilizing handlers with `useCallback` and memoizing derived data with `useMemo` and `React.memo` is critical when high-frequency timers are present in the same context.
**Action:** Always pre-calculate counts and filter lists in `useMemo` for components that are parent to high-frequency update sources (like Timers). Ensure all handlers passed to memoized children are wrapped in `useCallback`.
