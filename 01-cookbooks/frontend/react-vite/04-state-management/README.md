# State Management

| State | Default | Why |
|---|---|---|
| Local component state | useState/useReducer | Smallest owner and simplest lifecycle |
| Shareable view state | nuqs / URL | Bookmarkable and navigable |
| Remote/server state | TanStack Query | Cache, invalidation, retries, cancellation and mutations |
| Cross-component client-only state | Zustand when needed | Shared store without globalising everything |
| Form state | React Hook Form | Dirty/touched/validation lifecycle |
| Durable/offline state | IndexedDB only when required | Explicit persistence and synchronisation policy |
| Cross-tab signals | BroadcastChannel/storage event | Notify tabs; do not send secrets |

First identify the state owner. Do not install a global state library before proving shared client-only state needs it.

TanStack Query owns remote records. Zustand owns client-only state such as workspace panel preferences or transient multi-step interactions. Do not duplicate query data in Zustand without a documented invariant and reconciliation strategy.

Alternatives: Redux Toolkit for complex audited transitions; Jotai for atom-oriented state; XState for explicit workflows; Context for scoped dependency distribution.
