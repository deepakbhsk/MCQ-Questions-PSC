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

## 2025-05-16 - Stable Callbacks and Functional Updates

**Learning:**
1. **useRef for Callback Stability**: When a `useCallback` depends on a state that changes frequently (like `syncStatus`), it gets recreated often, causing downstream re-renders of memoized components. Using a `useRef` to track the state value and checking `.current` inside the callback allows removing the state from dependencies, ensuring a stable function reference.
2. **Avoiding Redundant Storage Reads**: In CRUD operations, reading from `localStorage` before every state update (e.g., `[...getStoredQuestions(), newQ]`) is O(N) and adds synchronous overhead. Functional state updates (`setQuestions(prev => ...)`) allow using the existing memory state, which is significantly faster and safer.
3. **Set for Batch Operations**: Using `Array.includes` inside a filter for batch deletions is O(N*M). Converting the deletion list to a `Set` makes it O(N+M), providing a noticeable boost for large libraries.

**Action:**
- Audit `useCallback` dependencies for frequently changing state; consider `useRef` stabilization.
- Always use functional updates for state that mirrors persistent storage to avoid redundant reads.
- Use `Set` for lookups in batch processing logic.
