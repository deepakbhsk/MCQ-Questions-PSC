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

## 2025-05-16 - Algorithmic Optimization and Effect Centralization

**Learning:**
1. **Data Normalization in useMemo**: Consolidating multiple O(N) filtering, mapping, and sorting operations into a single-pass derivation within a `useMemo` hook significantly reduces the computational overhead during render. Using indexed maps (O(1) lookup) for nested views (levels > exams > sets) keeps the UI responsive even as the dataset grows.
2. **Effect Centralization**: Moving side effects like `window.scrollTo` from multiple event handlers into a single `useEffect` hook tracking state transitions (e.g., `currentQuestionIndex`) ensures consistent behavior and reduces duplicate code.
3. **Module Scope Helpers**: Moving utility functions (like LaTeX processing) out of the component scope avoids redundant function allocations and keeps the component initialization lean.

**Action:**
- Perform a single O(N) pass for all related data derivations.
- Use composite keys for indexed lookups in `useMemo` to avoid collisions.
- Centralize DOM side effects in hooks instead of scattering them in handlers.
