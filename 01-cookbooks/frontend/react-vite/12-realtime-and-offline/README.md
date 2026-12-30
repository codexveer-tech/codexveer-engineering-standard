# Realtime and Offline

| Requirement | Default to evaluate |
|---|---|
| Occasional freshness | Polling |
| Server-to-browser events / AI token stream | Server-Sent Events |
| Bidirectional low-latency interaction | WebSocket |
| Cross-tab same-origin messages | BroadcastChannel |
| Single tab leader for polling | Web Locks, with fallback |
| Structured durable local data | IndexedDB |
| App shell/installability | Service worker/PWA when justified |

Define reconnect, backoff, ordering, duplicate handling, stale data, offline behavior, conflicts and user feedback. Never broadcast secrets or silently replay sensitive writes without a conflict/recovery policy.
