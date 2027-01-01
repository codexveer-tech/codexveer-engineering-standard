# Runtime and Distributed Front-End Engineering Practices

> **Companion to:** *Production-Ready React + Vite + TypeScript Architecture Guide*.
>
> **Status:** **Educational reference, not a mandate.** The architecture guide is the normative document for this project. This companion is a knowledge map of production front-end engineering beyond the baseline — for learning, for senior-level breadth, and for informed decisions when the product actually needs a capability.
>
> **Precedence:** If this companion conflicts with the architecture guide, the guide wins. Being in this file does not make a practice mandatory — the knowledge level and the guide's Decisions log are what determine that.
>
> **Code is adapted or newly written.** Run `npx tsc -b`, `npm run lint`, `npm run build`, and `npm run test` before relying on the snippets.
>
> **Diagrams are Mermaid**, not screenshots.

---

## How to read this document

- **The architecture guide is normative.** Its decisions (no `pages/`, Playwright, no `T` prefix, `PascalCase` components, single Zustand store, cookie-first tokens, integration-first testing, direct imports, feature boundaries, `tokenManager` in `lib/`, feature-level `api/`, `src/testing/`, `src/stores/`, hidden source maps, ky 2) are the project baseline. Do not contradict them from this file.
- **This companion is a knowledge reference.** Each section describes a practice, explains *when* it matters, and shows a reference snippet. **None of it is required by default.**
- **Knowledge level is labelled per section**, not a mandate:
  - **Established** — widely used in production SPAs today; worth understanding even if the current project does not use it.
  - **Situational** — earns its complexity when the product explicitly needs the capability (offline, cross-tab auth, large data).
  - **Advanced / explore** — specialized; understand the trade-offs before considering.
- **No duplication.** Anything already covered by the architecture guide is only referenced, not re-taught. §0 shows the mapping.
- **Where a companion item extends a guide section**, that is called out explicitly (e.g. "extends §16 `FeatureBoundary`", "extends §7 `ApiService` 401 handling").

```mermaid
flowchart TB
  Guide["Architecture Guide<br/>normative baseline<br/>folder structure, tooling, API, state, testing"]
  Companion["This companion<br/>educational reference<br/>runtime, distributed, browser APIs"]
  Companion -. extends, never contradicts .-> Guide
```

---

## Knowledge levels

| Level | Meaning | How to use it |
|---|---|---|
| **Established** | Widely used; low risk; worth knowing even if not adopted today. | Reference; adopt when it fits the product. |
| **Situational** | Adds dependency or lifecycle complexity; useful only when the product needs the capability. | Adopt when offline, cross-tab auth, large data, or a specific user need is explicit. |
| **Advanced / explore** | Specialized, MPA-only, or high operational cost. | Study before committing; pilot before broad use. |

```mermaid
flowchart TB
  E["Established<br/>preloadError, BroadcastChannel, Web Locks,<br/>virtualization, accessibility, scheduling,<br/>CSP, bfcache, resource hints, idempotency"]
  S["Situational<br/>Service Worker, IndexedDB/Dexie,<br/>workers, streaming, WebSocket queue,<br/>LoAF diagnostics"]
  A["Advanced / explore<br/>CRDT, Module Federation, OPFS,<br/>WebAuthn, WASM, Speculation Rules,<br/>View Transitions, React Compiler"]
  E --> S --> A
```

**Tiers describe when a practice is useful, not whether you must do it.** No tier is mandatory from this file. Mandatory decisions live in the architecture guide's Decisions log.

---

## 0. Relationship to the architecture guide

**Mandatory?** — *No* means the companion adds this practice and the architecture guide does not require it. *Guide* means the guide already covers the base topic and this entry is an extension. *Situational* means adopt only when the product needs the capability.

| Index item | Guide section | What this companion adds | Mandatory? |
|---|---|---|---|
| 1. Tree shaking and code splitting | §4 | `sideEffects: false`, CJS traps, build hygiene details | No |
| 2. Error boundaries | §16 | Async/event errors, `unhandledrejection`, `resetKeys` recovery | Guide |
| 3. BroadcastChannel | — | Cross-tab session and cache sync | Situational |
| 4. Memory profiling | — | Heap snapshots, retainer trees, detached DOM | No |
| 5. Service Worker and offline | — | PWA precache, prompt updates, cache strategies | Situational |
| 6. IndexedDB and Dexie | — | Versioned stores, compound indexes, `useLiveQuery` | Situational |
| 7. React and JS runtime internals | §4, §6 | `useSyncExternalStore`, React Compiler, task yielding | No |
| 8. Vite build pipeline | §4, §17 | `vite:preloadError`, TDZ, SRI, compression, CSP | No |
| 9. Concurrency and multi-tab coordination | — | Web Locks, OPFS, Web Workers, OffscreenCanvas | Situational |
| 10. Network resilience and edge caching | §7 | `AbortController`, refresh queue, SSE/WS backpressure, `Idempotency-Key` | Guide |
| 11. Virtualization, observers, CSS, resource hints | §4, §9 | TanStack Virtual, observers, `@layer`, container queries, `fetchpriority` | No |
| 12. Distributed state, testing, observability | §11, §12 | CRDT, Module Federation, version skew, WCAG, monorepo boundaries | Situational |

**No conflict with the guide.** All items are additions the guide does not cover, or extensions of existing guide sections. Where an extension exists, the companion notes it.

---

## 1. Micro React and JS runtime

### 1.1 `useSyncExternalStore` and tearing — *Established*

External mutable stores — DOM APIs, WebSockets, singletons — can tear during concurrent rendering: React can render different components against different snapshots in the same commit. `useSyncExternalStore` is the supported subscription primitive.

```ts
// src/lib/externalStore.ts
import { useSyncExternalStore } from "react";

export function useExternalStore<T>(
  subscribe: (cb: () => void) => () => void,
  getSnapshot: () => T
): T {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
```

**When to reach for it:** WebSocket connection state, media query / online status, third-party singletons that mutate outside React.

**Do not** use it to replace Zustand — Zustand already integrates correctly with React 18/19. This is for non-React mutable sources only.

### 1.2 React Compiler — *Advanced / explore*

React Compiler performs build-time memoization. In Vite, `@vitejs/plugin-react` v6+ exports `reactCompilerPreset`.

```ts
// vite.config.ts
import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
});
```

```bash
npm install -D @rolldown/plugin-babel babel-plugin-react-compiler
```

**Why it is exploratory:** before enabling broadly, measure how many components are skipped because they violate the Rules of React. Silent opt-out is the main failure mode — the compiler runs, a component is not memoized, and nobody notices.

### 1.3 Task scheduling and INP — *Established*

Long main-thread tasks delay painting and input response. Yield to the main thread at natural boundaries.

```ts
// src/lib/scheduling.ts
export async function yieldToMain(): Promise<void> {
  if ("scheduler" in globalThis && "yield" in (globalThis as any).scheduler) {
    return (globalThis as any).scheduler.yield();
  }
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export async function runInChunks<T>(
  items: T[],
  work: (item: T) => void,
  chunkSize = 50
): Promise<void> {
  for (let i = 0; i < items.length; i += chunkSize) {
    for (const item of items.slice(i, i + chunkSize)) work(item);
    await yieldToMain();
  }
}
```

- `requestAnimationFrame` when the work must land before the next paint.
- `flushSync` only when you must measure the DOM synchronously after a state update — an escape hatch, not a default.
- `key={id}` to reset component state cleanly instead of manually clearing fields in effects.

**Extends:** the guide's §4 "Rendering habits" (which covers colocation, `children`, lazy initializer). This adds the scheduling layer beneath it.

### 1.4 Error boundary gaps — *Established*

React error boundaries catch render and lifecycle errors. They do **not** catch errors in event handlers, in async code, or in the boundary itself.

**Extends** the guide's §16 `FeatureBoundary` (which combines `QueryErrorResetBoundary`, `ErrorBoundary`, and Sentry `captureException`). Add two things on top:

```tsx
// src/app/GlobalErrorListeners.tsx
useEffect(() => {
  const onRejection = (event: PromiseRejectionEvent) => {
    Sentry.captureException(event.reason);
  };
  window.addEventListener("unhandledrejection", onRejection);
  return () => window.removeEventListener("unhandledrejection", onRejection);
}, []);
```

And use `resetKeys` so the boundary resets when the route or key data changes, instead of requiring a full reload:

```tsx
<ErrorBoundary
  resetKeys={[location.pathname, userId]}
  fallbackRender={({ resetErrorBoundary }) => (
    <button onClick={resetErrorBoundary}>Retry</button>
  )}
>
  {children}
</ErrorBoundary>
```

---

## 2. Build recovery and deployment

### 2.1 `vite:preloadError` and stale chunks — *Established*

A tab opened before a deployment still references old chunk hashes. When `React.lazy` or a dynamic `import()` requests a removed chunk, the import rejects and the route shows an error until manual refresh.

Install the handler **before React mounts**:

```ts
// src/main.tsx — install before createRoot
const RELOAD_KEY = "vite-preload-reload";

window.addEventListener("vite:preloadError", (event) => {
  if (sessionStorage.getItem(RELOAD_KEY)) return;
  sessionStorage.setItem(RELOAD_KEY, "1");
  event.preventDefault();
  window.location.reload();
});
```

Clear the guard after a successful boot so a later legitimate deployment can recover again:

```ts
// after the app has mounted successfully
sessionStorage.removeItem(RELOAD_KEY);
```

**Why the guard matters:** without it, an offline user, an extension blocking the chunk, or a genuinely broken build can trigger an infinite reload loop.

```mermaid
flowchart LR
  A["Old tab requests<br/>removed chunk"] --> B["vite:preloadError"]
  B --> C{"sessionStorage<br/>guard set?"}
  C -- "no" --> D["Set guard<br/>reload once"]
  D --> E["Fresh index.html<br/>new chunk hashes"]
  C -- "yes" --> F["Stop reloading<br/>show error / offline state"]
```

### 2.2 CDN cache headers — *Established*

| Asset | Header |
|---|---|
| `index.html` | `Cache-Control: no-cache` |
| `/assets/*` hashed bundles | `Cache-Control: public, max-age=31536000, immutable` |
| API responses | `Cache-Control: no-store` unless explicitly cacheable |

The HTML must never be long-cached, otherwise the browser keeps referencing old chunk names. **Extends** the guide's §17 deployment notes (which cover SPA fallback and env files) with the header table.

### 2.3 Build hygiene and TDZ — *Established*

- `"sideEffects": false` in `package.json` when the package is genuinely side-effect free; otherwise tree shaking can drop required CSS or polyfills.
- Prefer ESM packages such as `lodash-es` over CommonJS builds when tree shaking matters.
- **TDZ in production:** `ReferenceError: Cannot access 'X' before initialization` often appears only after bundling because ESBuild dev semantics and Rollup/Rolldown static ordering differ for circular imports. Run `npm run build && npm run preview` in CI, not only `vite dev`.

### 2.4 Speculation Rules and View Transitions — *Advanced / explore*

- **Speculation Rules API** replaces `<link rel="prerender">` for full-page navigations. It applies to MPA-style navigations, **not** SPA internal routes. Use it for marketing or content pages, not the authenticated app shell.
- **React `<ViewTransition>`** is stable in React 19.3. It wraps UI and animates enter/exit/share transitions. Optional; should not block other practices.

### 2.5 Subresource Integrity and pre-compression — *Established*

**Pre-compression.** Serve `.br` and `.gz` variants so the CDN does not compress on the fly.

```ts
// vite.config.ts
import { compression } from "vite-plugin-compression2";

export default defineConfig({
  plugins: [
    compression({ algorithm: "brotliCompress", threshold: 1024 }),
    compression({ algorithm: "gzip", threshold: 1024 }),
  ],
});
```

Set `Content-Encoding: br` or `gzip` at the CDN based on `Accept-Encoding`. Do not compress `.woff2`, `.png`, `.jpg`, `.mp4` — they are already compressed.

**SRI.** Pins the hash of a script or stylesheet; the browser refuses to execute a file whose bytes do not match.

```html
<script
  type="module"
  src="/assets/app-abc123.js"
  integrity="sha384-<base64-hash>"
  crossorigin="anonymous"
></script>
```

SRI matters most for **third-party scripts** — analytics, chat widgets, payment SDKs — where you do not control the origin. For your own Vite-built assets, Vite injects module preload tags dynamically; SRI on dynamic `import()` is not universally enforced across browsers. Rely on HTTPS and CSP for your own chunks; apply SRI to static `<script>` / `<link>` tags in `index.html` and to third-party scripts.

### 2.6 Strict CSP and Trusted Types — *Established*

A Content Security Policy restricts which origins can execute scripts, load styles, connect to APIs, and frame the page. For a static SPA, **hash-based CSP** is the strict default; avoid `unsafe-inline` and `unsafe-eval`.

```http
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'sha256-<hash1>' 'sha256-<hash2>';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https://cdn.example.com;
  font-src 'self' https://fonts.example.com;
  connect-src 'self' https://api.example.com https://realtime.example.com;
  frame-ancestors 'none';
  base-uri 'self';
  object-src 'none';
  form-action 'self';
  upgrade-insecure-requests;
```

Rules:
- Hash any inline `<script>` block that must remain. Prefer external bundles; avoid inline scripts where possible.
- `style-src 'unsafe-inline'` is often unavoidable with Tailwind/Radix; move to nonces if your server can inject them.
- `frame-ancestors 'none'` prevents clickjacking.
- Add `report-to` / `report-uri` to collect violations before enforcing.

**Trusted Types** enforces that scripts only receive HTML from a `TrustedTypePolicy`, eliminating a large class of DOM XSS.

```http
Content-Security-Policy:
  require-trusted-types-for 'script';
  trusted-types default dompurify;
```

**Important:** the policy must be created at module load, and module load must not throw in environments without Trusted Types (Firefox, Safari, Node/Vitest). Guard the policy creation itself, not just the call site.

```ts
// src/lib/safeHtml.ts
import DOMPurify from "dompurify";

// Trusted Types is Chromium-only. Do not create the policy at module load
// in environments where `trustedTypes` is undefined, or the import throws.
const policy =
  typeof globalThis !== "undefined" && "trustedTypes" in globalThis
    ? (globalThis as any).trustedTypes.createPolicy("dompurify", {
        createHTML: (input: string) => DOMPurify.sanitize(input),
      })
    : null;

export function safeHtml(untrusted: string): TrustedHTML | string {
  return policy ? policy.createHTML(untrusted) : DOMPurify.sanitize(untrusted);
}
```

```tsx
<div dangerouslySetInnerHTML={{ __html: safeHtml(userContent) }} />
```

**Extends** the guide's §16 security section (which introduces `DOMPurify` for XSS). This adds the CSP header and the Trusted Types policy wrapper.

**Enforcement note:** `require-trusted-types-for` is enforced by Chromium; other browsers ignore it and fall back to normal sanitization. Test both paths. If you adopt Trusted Types, every `innerHTML`, `document.write`, `insertAdjacentHTML`, and `dangerouslySetInnerHTML` call must go through a policy or the browser throws.

---

## 3. Cross-tab coordination

### 3.1 BroadcastChannel — *Established*

Use one channel per concern, not one channel for everything.

```ts
// src/lib/tabSync.ts
type TabMessage =
  | { type: "logout"; senderId: string }
  | { type: "session-updated"; senderId: string }
  | { type: "invalidate"; keys: string[]; senderId: string };

const CHANNEL = "app-tab-sync";
const senderId = crypto.randomUUID();

export function createTabSync(onMessage: (msg: TabMessage) => void) {
  if ("BroadcastChannel" in window) {
    const channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = (event) => {
      if (event.data?.senderId === senderId) return; // prevent self-echo
      onMessage(event.data);
    };
    return () => channel.close();
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key !== CHANNEL || !event.newValue) return;
    const msg = JSON.parse(event.newValue) as TabMessage;
    if (msg.senderId === senderId) return;
    onMessage(msg);
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

export function broadcast(message: Omit<TabMessage, "senderId">) {
  const payload = { ...message, senderId };
  if ("BroadcastChannel" in window) {
    const channel = new BroadcastChannel(CHANNEL);
    channel.postMessage(payload);
    channel.close();
    return;
  }
  localStorage.setItem(CHANNEL, JSON.stringify(payload));
}
```

**Logout flow:** call the server logout endpoint first, then broadcast `logout`. Other tabs clear the store and navigate to `/auth/login`.

**Cache invalidation:** broadcast keys, not payloads. Each tab decides how to refetch.

**Double-fire warning:** do not register both `BroadcastChannel` and `storage` listeners in the same environment without a mutual-exclusion flag. Both can fire for the same event and process it twice.

### 3.2 Web Locks and single-flight refresh — *Established*

Multiple tabs refreshing a one-time-use refresh token race. Web Locks elects one holder. **Do not** use `ifAvailable: true` — that causes the waiting tab to skip the lock and refresh anyway, which is the exact bug this section prevents. Use a blocking request so waiting tabs **wait**, then check whether the token has already been rotated.

The canonical refresh implementation is in §5.2 (`src/lib/authRefresh.ts`). This section wraps it in a cross-tab Web Lock.

```ts
// src/lib/singleFlight.ts
import { tokens } from "@/lib/tokenManager";
import { refreshAccessToken } from "@/lib/authRefresh";

let refreshPromise: Promise<string> | null = null;

export async function refreshTokenSingleFlight(
  expiredToken: string | null
): Promise<string> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    if (!("locks" in navigator)) {
      // Web Locks requires a secure context (HTTPS or localhost).
      return refreshAccessToken();
    }

    // Blocking request: tabs wait in queue until the current holder releases.
    return navigator.locks.request("auth:refresh", async () => {
      const current = tokens.access();
      // Another tab refreshed while we waited in the queue.
      if (expiredToken !== null && current && current !== expiredToken) {
        return current;
      }
      return refreshAccessToken();
    });
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}
```

**Call site — must stay lib-level (never import from `features/`):**

```ts
// In the ApiService 401 handler (src/lib/apiService.ts)
import { refreshTokenSingleFlight } from "@/lib/singleFlight";

const expired = request.headers.get("Authorization")?.replace("Bearer ", "") ?? null;
const newToken = await refreshTokenSingleFlight(expired);
```

**Two-layer dedupe, not duplication:**
- `refreshAccessToken()` in §5.2 dedupes **within a tab** via the `inFlight` promise queue.
- `refreshTokenSingleFlight()` above dedupes **across tabs** via the Web Lock and the token-rotation check.
- They compose: the Web Lock elects one tab; inside that tab, `inFlight` ensures parallel callers share one request.

**Boundary note:** this must use a lib-level refresh, not `authService` from the auth feature. The architecture guide's boundary rules (features never imported by shared code) apply. The guide's `ApiService` already posts to `/auth/refresh` inline from lib; the snippets above wrap that path.

Rules:
- **In-tab:** a promise queue is enough for concurrent `401` responses — §5.2.
- **Cross-tab:** Web Locks for the one-time refresh — this section.
- **Fallback:** `navigator.locks` is `undefined` on plain HTTP. A `localStorage` lease is a fallback but racy; prefer HTTPS or localhost in all environments.
- **Why the token comparison matters:** with a blocking lock, a queued tab wakes up *after* the first tab has already written the new token. Without the check, it would call `refresh()` with the now-stale refresh token and receive a rotation error.

### 3.3 Coordination matrix — *Informational*

| Need | Mechanism | Level |
|---|---|---|
| Logout / session sync | `BroadcastChannel` + `storage` fallback | Established |
| Cache invalidation | `BroadcastChannel` with keys | Established |
| One-time token refresh (cross-tab) | Web Locks | Established |
| Parallel 401s (in-tab) | Promise queue in `authRefresh.ts` | Established |
| Leader tab for background sync | Web Locks | Situational |
| High-frequency shared state | Prefer server state or IndexedDB, not tab messages | Situational |

---

## 4. Persistence and offline — *Situational*

> Adopt only when the product explicitly requires offline use, local-first behavior, or large local datasets. Service Workers and IndexedDB add lifecycle and testing complexity that most CRUD apps do not need.

### 4.1 Service Worker and `vite-plugin-pwa`

Use `registerType: "prompt"` so a new deployment does not silently take over a long-lived tab.

```ts
// vite.config.ts
import { VitePWA } from "vite-plugin-pwa";

VitePWA({
  registerType: "prompt",
  workbox: {
    globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
    navigateFallback: "/index.html",
  },
});
```

```ts
// src/main.tsx
import { registerSW } from "virtual:pwa-register";

const updateSW = registerSW({
  onNeedRefresh() {
    // show a toast: "New version available — reload"
    // on user accept:
    updateSW(true);
  },
  onOfflineReady() {
    // optional: show "Ready for offline use"
  },
});
```

Cache strategy baseline:
- Precache hashed Vite assets with `self.__WB_MANIFEST`.
- `NavigationRoute` fallback to `index.html` for SPA routes.
- `CacheFirst` for immutable hashed assets.
- `NetworkFirst` for API data that must be fresh.
- `StaleWhileRevalidate` for non-critical UI data.

### 4.2 IndexedDB and Dexie

Use Dexie for versioned object stores, compound indexes, and reactive reads.

```ts
// src/lib/db.ts
import Dexie, { type Table } from "dexie";

export type Note = { id?: number; title: string; body: string; updatedAt: number };

class AppDB extends Dexie {
  notes!: Table<Note, number>;

  constructor() {
    super("app-db");
    this.version(1).stores({
      notes: "++id, updatedAt, [title+updatedAt]",
    });
  }
}

export const db = new AppDB();
```

```ts
// React read path
import { useLiveQuery } from "dexie-react-hooks";

const notes = useLiveQuery(
  () => db.notes.orderBy("updatedAt").reverse().toArray(),
  []
);
```

**Vite gotcha:** without dedupe, `useLiveQuery` can silently fail to re-render.

```ts
// vite.config.ts
resolve: {
  dedupe: ["dexie"],
}
```

**Transaction rule:** keep transactions at the data layer. Do not hold an IndexedDB transaction open across an `await` of unrelated network work; transactions auto-commit when the microtask queue drains.

### 4.3 OPFS and SQLite WASM — *Advanced / explore*

- Plain OPFS VFS requires `SharedArrayBuffer`, which requires COOP/COEP:
  - `Cross-Origin-Opener-Policy: same-origin`
  - `Cross-Origin-Embedder-Policy: require-corp`
- The **OPFS SyncAccessHandle pool VFS** (`installOpfsSAHPoolVfs`) does **not** require COOP/COEP or `SharedArrayBuffer`. Use it if you want OPFS without cross-origin isolation.
- Call `navigator.storage.persist()` to request persistent storage and reduce eviction risk.
- Run synchronous OPFS/SQLite work inside a dedicated Worker, not the main thread.

### 4.4 Web Workers and OffscreenCanvas — *Situational*

Move CPU-heavy work off the main thread:
- large JSON parsing,
- client-side encryption or hashing,
- canvas/chart rendering at high frame rates.

Use `new Worker(new URL("./worker.ts", import.meta.url), { type: "module" })` so Vite bundles the worker correctly. Use `OffscreenCanvas` when rendering charts or visualizations that do not need DOM access.

---

## 5. Network resilience, streaming, and diagnostics

### 5.1 `AbortController` — *Established*

Cancel stale requests on keystrokes, route changes, or unmount.

```ts
const controller = new AbortController();

fetch("/api/search?q=" + encodeURIComponent(q), {
  signal: controller.signal,
}).catch((error) => {
  if (error.name === "AbortError") return;
  throw error;
});

// on next keystroke or unmount
controller.abort();
```

With TanStack Query, pass `signal` through to the query function and let the query client abort on key change or unmount.

### 5.2 401 refresh queue — *Established*

The architecture guide's `ApiService` retries once on `401`. Add a single-flight queue so parallel `401` responses share one refresh — **without importing from `features/`**. This is the canonical refresh implementation; §3.2 wraps it with the cross-tab Web Lock.

```ts
// src/lib/authRefresh.ts
import ky from "ky";
import { env } from "@/config/env";
import { tokens } from "@/lib/tokenManager";

let inFlight: Promise<string> | null = null;

export function refreshAccessToken(): Promise<string> {
  if (!inFlight) {
    // Chain .finally on the assigned promise so rejection propagates
    // through `inFlight` itself instead of an orphaned derived promise.
    inFlight = ky
      .post(`${env.apiUrl}auth/refresh`, {
        json: { refreshToken: tokens.refresh() },
      })
      .json<{ accessToken: string; refreshToken: string }>()
      .then((r) => {
        tokens.save(r); // the old refresh token no longer works
        return r.accessToken;
      })
      .finally(() => {
        inFlight = null;
      });
  }
  return inFlight;
}
```

**Working version.** The starter's [`src/lib/refreshBearer.ts`](../../../starters/react-vite/src/lib/refreshBearer.ts) is a tested implementation that does the jobs of both this section and §3.2 in one file.

**In-tab only.** This dedupes parallel `401` responses *within a single tab*. For cross-tab coordination, wrap it with `refreshTokenSingleFlight` from §3.2.

**Why the `.finally()` placement matters:** `inFlight.finally(fn)` as a separate statement returns a *derived* promise that no one awaits. If `refreshToken()` rejects, that derived promise rejects with no handler and triggers `unhandledrejection` in the browser — noise in Sentry, and in strict CI modes a test failure. Chaining `.finally()` on the assigned promise keeps the rejection on the same promise callers actually await.

**Extends** the guide's §7 `ApiService` (which handles a single `401` retry inline). This adds the parallel-request dedupe.

### 5.3 SSE, WebSocket, and NDJSON backpressure — *Situational*

- **SSE / NDJSON over `fetch` stream:** backpressure is natural. Stop reading from the `ReadableStream` reader and the server eventually blocks on the socket.
- **WebSocket:** the browser WebSocket API exposes `bufferedAmount`, but **no drain event**. You must poll or enforce an application-level queue cap.

```ts
// Minimal WebSocket queue cap with connection-state guard
const MAX_QUEUE = 1_000;
let queue: string[] = [];

function sendMessage(ws: WebSocket, payload: string) {
  if (queue.length >= MAX_QUEUE) {
    queue.shift(); // or drop with telemetry; never grow unbounded
  }
  queue.push(payload);
  flush(ws);
}

function flush(ws: WebSocket) {
  // ws.send() throws InvalidStateError if readyState is CONNECTING,
  // CLOSING, or CLOSED. Check state before draining.
  if (ws.readyState !== WebSocket.OPEN) return;
  while (queue.length && ws.bufferedAmount < 1_000_000) {
    ws.send(queue.shift()!);
  }
}

// Drain queued messages as soon as the socket becomes writable,
// even if no further sendMessage() calls occur.
ws.addEventListener("open", () => flush(ws));
```

**Why both guards:** the `readyState` check prevents `send()` from throwing while connecting or reconnecting. The `open` listener guarantees queued messages drain as soon as the socket is writable — otherwise the queue would sit idle until the next `sendMessage()` call, which may never come. If your reconnect handler already calls `flush(ws)` after opening, the `open` listener is redundant — keep one, not both.

Reconnect with capped exponential backoff and jitter. Do not use a fixed 1-second retry.

### 5.4 Tab lifecycle, `sendBeacon`, and bfcache — *Established*

- Pause polling when `document.visibilityState === "hidden"`.
- Resume and refetch on `visibilitychange` when visible.
- On tab close, flush final telemetry with `navigator.sendBeacon()`.
- **Do not register `unload` listeners.** They block bfcache in Firefox, Safari, and Chromium, costing a full reload on back/forward navigation. Use `pagehide` instead.
- Close IndexedDB connections on `pagehide` so the browser can safely put the page in bfcache.
- On `pageshow`, check `event.persisted`. A `true` value means the page was restored from bfcache and may hold stale auth, sockets, or query data.

```ts
window.addEventListener("pagehide", () => {
  db.close(); // allows bfcache in Chromium and Safari
  const payload = JSON.stringify({ type: "page-hide", at: Date.now() });
  navigator.sendBeacon("/telemetry", payload);
});

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    // Restored from bfcache. Reconnect and refetch what is stale.
    reconnectWebSocket();
    queryClient.invalidateQueries();
    refreshAuthIfExpired();
  }
});
```

Enforce the no-`unload` policy at the HTTP layer as well:

```http
Permissions-Policy: unload=()
```

**bfcache eligibility checklist:**
- No `unload` handler.
- No `Cache-Control: no-store` on the HTML response (it disables bfcache in Chromium).
- Open IndexedDB connections closed or `close()`-able on `pagehide`.
- WebSocket and EventSource connections closed on `pagehide`.

### 5.5 Memory profiling — *Established process*

Use Chrome DevTools:
1. **Heap snapshot diff:** take a baseline, perform the suspected interaction, take a second snapshot, filter "Objects allocated between snapshots".
2. **Allocation instrumentation on timeline:** record while interacting; long-lived blue bars indicate retained allocations.
3. **Retainer tree:** inspect detached DOM nodes and see which React Fiber or closure keeps them alive.
4. **Common leak sources:** `useEffect` listeners and timers without cleanup, subscriptions that never unsubscribe, stale closures holding large state, and event listeners attached to removed DOM nodes.

Rule: every `addEventListener`, `setInterval`, and subscription in an effect must have a matching cleanup in the return function.

### 5.6 Long Animation Frames (LoAF) — *Situational*

`web-vitals` tells you *that* INP is bad. LoAF tells you *why*: which script, style, or layout phase blocked the frame.

```ts
// src/lib/loaf.ts
export function observeLongAnimationFrames(
  onEntry: (entry: PerformanceLongAnimationFrameTiming) => void
) {
  if (!("PerformanceObserver" in window)) return () => {};
  const supported = (PerformanceObserver as any).supportedEntryTypes?.includes(
    "long-animation-frame"
  );
  if (!supported) return () => {};

  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries() as PerformanceLongAnimationFrameTiming[]) {
      onEntry(entry);
    }
  });

  observer.observe({ type: "long-animation-frame", buffered: true });
  return () => observer.disconnect();
}
```

Key fields:
- `duration` — total frame time; anything above 200 ms indicates a blocking frame.
- `renderStart` — when render work began.
- `styleAndLayoutStart` — when style and layout began; a large gap here points to CSS or forced reflow.
- `blockingDuration` — the portion attributable to long tasks.
- `scripts[]` — per-script attribution with `sourceURL`, `sourceFunctionName`, `sourceCharPosition`, and `invoker`. This is how you find the offending `setState` or event handler.

Send LoAF summaries to Sentry as breadcrumbs rather than raw entries to keep telemetry volume low.

### 5.7 Optimistic mutations and `Idempotency-Key` — *Established*

Two related concerns:
1. **Optimistic UI:** update the cache before the server responds, roll back on error.
2. **Idempotency:** retrying a `POST` after a network failure must not create a duplicate record.

TanStack Query handles (1) with `onMutate` / `onError` rollback. The server handles (2) by deduplicating on an `Idempotency-Key` header.

**The key must be generated per logical submission, not per component mount.** `useRef(crypto.randomUUID()).current` persists for the component's lifetime — the second distinct note submitted without unmounting would reuse the same key, and the server would return the first note's response, silently losing the second. Generate the key in the submit handler instead:

```ts
// features/notes/hooks/useCreateNote.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService } from "@/lib/apiService";

type NewNote = { title: string; body: string };
type Note = NewNote & { id: string };

export function useCreateNote() {
  const qc = useQueryClient();

  return useMutation({
    // The key comes from variables, generated per submission.
    mutationFn: ({ note, idempotencyKey }: { note: NewNote; idempotencyKey: string }) =>
      apiService.post<Note>("notes", note, {
        headers: { "Idempotency-Key": idempotencyKey },
      }),

    onMutate: async ({ note }) => {
      await qc.cancelQueries({ queryKey: ["notes"] });
      const previous = qc.getQueryData<Note[]>(["notes"]);
      qc.setQueryData<Note[]>(["notes"], (old = []) => [
        ...old,
        { ...note, id: `temp-${Date.now()}` },
      ]);
      return { previous };
    },

    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(["notes"], ctx.previous);
    },

    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["notes"] });
    },
  });
}
```

```ts
// features/notes/components/NoteForm.tsx
function handleSubmit(note: NewNote) {
  // A fresh key for each distinct submission.
  // Every retry of this one submission reuses the same key.
  mutation.mutate({ note, idempotencyKey: crypto.randomUUID() });
}
```

**Why this works for both retries and new submissions:**
- TanStack Query mutations do **not** retry by default; the key is generated once per `mutate()` call and reused across any internal `ky` retries.
- If you enable TanStack Query mutation retries, the same variables (including `idempotencyKey`) are passed to every retry — so retries of one submission share the key.
- A new `mutate()` call gets a fresh `crypto.randomUUID()` — so distinct submissions get distinct keys and the server does not deduplicate them together.

**Server contract:** the server stores the key for at least the retry window (commonly 24 hours), and on a duplicate returns the original response instead of creating a new record. The client cannot enforce idempotency on its own; this is a client + server contract.

---

## 6. Virtualization, observers, CSS, and resource hints

### 6.1 TanStack Virtual — *Established for large lists*

Render only the visible window. The DOM node count should not grow with dataset size.

```tsx
import { useVirtualizer } from "@tanstack/react-virtual";

function Rows({ items }: { items: string[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 48,
    overscan: 10,
  });

  return (
    <div ref={parentRef} style={{ height: 600, overflow: "auto" }}>
      <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
        {virtualizer.getVirtualItems().map((row) => (
          <div
            key={row.key}
            style={{
              position: "absolute",
              top: row.start,
              height: row.size,
            }}
          >
            {items[row.index]}
          </div>
        ))}
      </div>
    </div>
  );
}
```

Rules:
- The scroll container must have an explicit height.
- Keep `overscan` moderate.
- Above roughly 10k rows, consider server-side pagination instead of rendering a huge virtual dataset.
- Do not virtualize content users expect to find with browser native search.

### 6.2 Observers and modern CSS — *Established*

- **`IntersectionObserver`:** lazy-mount below-the-fold charts, images, or sections.
- **`ResizeObserver`:** react to element size changes without a window resize listener.
- **`MutationObserver`:** observe third-party DOM changes when integration requires it.
- **`@container` queries:** make components respond to their container, not the viewport.
- **`:has()`:** parent selection when supported.
- **CSS `@layer`:** isolate third-party styles so they do not accidentally override app styles.

Avoid forced synchronous reflows: read layout (`offsetHeight`, `getBoundingClientRect`) before writing styles in the same frame, or batch reads and writes.

### 6.3 Accessibility baseline — *Established*

- Pre-mount live regions before updating them:

```tsx
<div aria-live="polite" aria-atomic="true" />
```

A dynamically inserted live region may not announce its first update in some screen readers.

- Modal focus trap: move focus into the dialog on open, trap `Tab`, and restore focus to the trigger on close.
- Route change: move focus to the new page's main heading so keyboard and screen-reader users know the page changed.
- Use logical CSS properties (`margin-inline-start`, `padding-inline-end`) for RTL support.

### 6.4 Hardware-adjacent APIs — *Advanced / explore*

- **WebAuthn / Passkeys:** biometric or device-bound authentication via `navigator.credentials`. Requires server-side challenge and credential verification.
- **File streams:** `File.stream()` for large uploads without loading the whole file into memory.
- **WASM:** Rust/C++ modules loaded through Vite. Treat WASM as a specialized tool; do not use it for ordinary UI logic.

### 6.5 Resource hints and `fetchpriority` — *Established*

LCP is usually the hero image or the main `<h1>` text. Give the browser a head start on the origin and the asset.

```html
<!-- Origin hints in <head> — keep to 2–3 critical origins -->
<link rel="preconnect" href="https://api.example.com" />
<link rel="preconnect" href="https://cdn.example.com" crossorigin />
<link rel="dns-prefetch" href="https://analytics.example.com" />
```

```html
<!-- LCP hero image: high priority, async decode -->
<img
  src="/hero.avif"
  fetchpriority="high"
  decoding="async"
  width="1200"
  height="630"
  alt="..."
/>

<!-- Below-the-fold images: low priority, lazy -->
<img
  src="/gallery-01.jpg"
  fetchpriority="low"
  loading="lazy"
  decoding="async"
  width="600"
  height="400"
  alt="..."
/>
```

Rules:
- **Do not preconnect to more than ~3 origins.** Each preconnect opens a socket and costs resources that compete with the critical path.
- Use `crossorigin` on preconnect when the target is a cross-origin font or image CDN, otherwise the connection is not reused.
- Use `fetchpriority="high"` on **one** element per page — the LCP candidate. Applying it broadly defeats the purpose.
- Vite already injects `<link rel="modulepreload">` for entry chunks. Do not duplicate them manually.
- `preload` only assets discovered late by the browser (fonts in CSS, hero images set via JS). Do not preload what the browser will find in the first HTML pass anyway.

---

## 7. Distributed client state and release engineering

### 7.1 CRDT and local-first — *Advanced / explore*

CRDTs (Yjs, ElectricSQL) are for offline collaboration and automatic conflict merging. They are **not** a replacement for Zustand or TanStack Query in a normal CRUD app.

Adopt when:
- multiple users edit the same document offline,
- conflicts must merge without a central lock,
- the product is explicitly local-first.

Do not adopt CRDTs just to "avoid loading states". The operational complexity is real.

### 7.2 Module Federation and micro-frontends — *Advanced / explore*

`@module-federation/vite` supports Vite 5–8 and React 19. The core constraint is organizational: each team owns a vertical slice and deploys independently. If one team owns the whole app, micro-frontends add cost without benefit.

```ts
// module-federation.config.ts (remote)
import { createModuleFederationConfig } from "@module-federation/vite";

export default createModuleFederationConfig({
  name: "dashboard",
  filename: "remoteEntry.js",
  exposes: {
    "./Dashboard": "./src/features/dashboard/App.tsx",
  },
  shared: {
    react: { singleton: true },
    "react/": { singleton: true },
  },
});
```

Use `type: "module"` for Vite remotes. Use `registerRemotes()` and `loadRemote()` for dynamic runtime loading.

### 7.3 Version skew and canary — *Established*

Canary and rolling deployments require **skew protection**: a user with an old frontend must not talk to a new backend that expects different fields or auth semantics.

- On Vercel, Skew Protection is built in.
- Self-hosted: bind frontend builds to backend versions, and keep old assets available until the long-tail session window has expired.
- Pair with `vite:preloadError` recovery (§2.1): the preload handler handles missing chunks; skew protection handles API contract mismatch.

**Extends** the guide's §17 deployment notes with the runtime contract that goes with any canary or rolling release.

### 7.4 Observability and PII — *Situational*

- Capture **INP, LCP, CLS** with `web-vitals`.
- In Sentry, scrub PII in `beforeSend`:

```ts
Sentry.init({
  beforeSend(event) {    // remove tokens, emails, authorization headers
    return event;
  },
});
```

- Gate third-party analytics behind consent. Do not load analytics scripts before consent if the policy requires opt-in.
- Track deployment version as a tag so errors can be attributed to a release.

**Extends** the guide's §16 Sentry setup (which captures exceptions) with PII scrubbing and consent gating.

### 7.5 Monorepo workspace boundaries — *Situational*

A monorepo is justified when **multiple apps share code** — a design system, an API client, an auth package — or when the product is a platform with independently deployable parts. It is not justified for a single app with a single team.

```yaml
# pnpm-workspace.yaml
packages:
  - "apps/*"
  - "packages/*"
```

```jsonc
// turbo.json
{
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": ["dist/**"] },
    "lint": {},
    "test": { "dependsOn": ["^build"] },
    "typecheck": {}
  }
}
```

Boundary rules:
- **Apps** (`apps/web`, `apps/admin`) may depend on packages, never on each other.
- **Packages** (`packages/ui`, `packages/api-client`, `packages/auth`) may depend on other packages, never on apps.
- Enforce boundaries with `eslint-plugin-boundaries` or `@nx/enforce-module-boundaries`, or with pnpm's strict workspace graph.
- Use **Changesets** to version and publish packages independently.
- Keep the **feature-based layout inside each app** (the architecture guide's rules still apply); packages are for **cross-app** shared code, features are for **within-app** organization.

Do not move everything into `packages/` preemptively. Start with one app, extract a package only when a second app needs the same code.

---

## 8. Senior-level interview scenarios

These map directly to the practices above. Useful for study, not for mandated behavior.

1. **"A user keeps a tab open across a deployment and clicks a lazy route. What happens?"**
   Expected: stale chunk 404, `vite:preloadError`, reload once, `sessionStorage` guard, `index.html` `no-cache`, fresh chunk hashes.

2. **"Five tabs simultaneously refresh an expired JWT. How do you prevent a stampede?"**
   Expected: in-tab promise queue (`authRefresh.ts`) + cross-tab Web Lock (`singleFlight.ts`); the waiting tab checks whether the token was already rotated before calling `refresh()`; fallback to `localStorage` lease only when Web Locks unavailable.

3. **"A 10,000-row table with live search lags on every keystroke. Walk through the layers."**
   Expected: `useDeferredValue` / `startTransition`, `AbortController` for stale requests, TanStack Virtual, Web Worker for filtering, task yielding for INP.

4. **"Why does a component work in `vite dev` but throw a TDZ `ReferenceError` in `vite build`?"**
   Expected: circular imports, ESBuild dev semantics vs Rollup/Rolldown static bundling; reproduce with `npm run build && npm run preview`.

5. **"INP is high in production but smooth locally. How do you find the cause?"**
   Expected: `web-vitals` attributes the route; LoAF entries show `blockingDuration`, `styleAndLayoutStart`, and the offending `scripts[]` entries; correlate with deployment version in Sentry.

6. **"Back/forward navigation is slow. What blocks bfcache?"**
   Expected: `unload` listeners, `Cache-Control: no-store` on HTML, open IndexedDB connections, WebSocket connections; fix with `pagehide` + `Permissions-Policy: unload=()` + `pageshow.persisted` handling.

7. **"A retried `POST` created two orders. How do you prevent this?"**
   Expected: client-generated `Idempotency-Key` header, generated once per logical submission (not per component mount) and reused on every retry of that submission; server deduplicates and returns the original response; TanStack Query `onMutate` rollback so the optimistic row is removed on error.

8. **"How does `safeHtml` behave in Firefox where Trusted Types is undefined?"**
   Expected: policy is only created when `trustedTypes` is in `globalThis`; Firefox falls back to `DOMPurify.sanitize` returning a plain string; Chromium returns a `TrustedHTML`. The module must not throw at import time.

9. **"A WebSocket reconnects while messages are queued. How do you avoid a `send()` throw?"**
   Expected: check `ws.readyState === WebSocket.OPEN` before draining the queue; attach an `open` listener to flush queued messages when the socket becomes writable; cap the queue size so it does not grow unbounded while disconnected.

---

## 9. Guidance notes

These are **recommendations for study and decision-making**, not binding mandates. The architecture guide's Decisions log remains the normative record.

**Rows marked "do not reintroduce" or "must stay in `src/lib/`" are reminders of guide decisions, not new guidance.** They are restated here so a reader of the companion alone does not accidentally undo a guide decision.

| Topic | Guidance | Rationale |
|---|---|---|
| `pages/` folder | Do not reintroduce | Guide's Decision: no `pages/` — routes under `src/routes/`. |
| Offline / IndexedDB | Situational, adopt when product needs it | Lifecycle complexity is not justified for most CRUD apps. |
| `vite:preloadError` recovery | Established | Low-cost; prevents a common production white screen. |
| BroadcastChannel | Established | Same-origin tab sync is exactly the API's purpose. |
| Web Locks | Established (blocking request + token rotation check) | `ifAvailable: true` causes the double-refresh bug this section prevents. |
| React Compiler | Advanced / explore | Silent opt-out for Rules of React violations. |
| Speculation Rules | Advanced / explore, MPA only | Does not apply to SPA internal routes. |
| Module Federation | Advanced / explore | Organizational decision, not a technical default. |
| CRDT | Advanced / explore | Solves offline collaboration, not ordinary state management. |
| CSP | Established (hash-based) | Cheap once the header is set; hashes work for static builds. |
| Trusted Types | Established (with DOMPurify policy, guarded at module load) | Defense-in-depth against DOM XSS; Chromium enforces, others fall back. |
| bfcache | Established | `unload` handlers block bfcache and are being deprecated; `pagehide` + `pageshow.persisted` is the replacement. |
| LoAF diagnostics | Situational | `web-vitals` says INP is bad; LoAF says why. |
| Resource hints | Established (≤3 origins) | Over-preconnecting competes with the critical path. |
| `Idempotency-Key` | Established (generated per submission, not per mount) | Client must generate and reuse the key per logical submission; server cannot distinguish a retry from a new action without it. |
| SRI | Established for third-party; optional for own assets | Dynamic `import()` SRI is not universally enforced; static tags and third-party scripts benefit most. |
| Monorepo | Situational — extract when shared | Monorepo adds build complexity; extract packages only when a second app needs the code. |
| `tokenManager` / refresh helper location | Must stay in `src/lib/` | Guide boundary rule: shared code never imports from `features/`. |
| Refresh dedupe layers | `authRefresh.ts` (in-tab) + `singleFlight.ts` (cross-tab) | Two layers do different jobs; they compose, not duplicate. |
| WebSocket queue | Situational (with `readyState` guard + `open` listener) | `send()` throws when not `OPEN`; queued messages must drain deterministically on connect. |

---

## 10. Source provenance

### From the 12-part index

- Tree shaking and code splitting: ES module static analysis, `sideEffects: false`, CJS traps, `React.lazy`, vendor chunks, visualizer.
- Error boundaries: subtree isolation, async/event gap, `unhandledrejection`, `resetKeys`.
- BroadcastChannel: logout sync, cache invalidation, sender ID, cleanup.
- Memory profiling: heap snapshot diff, allocation instrumentation, retainer trees, detached DOM, effect cleanup.
- Service Worker: precache manifest, `NavigationRoute`, `CacheFirst` / `NetworkFirst` / `StaleWhileRevalidate`, `registerType: "prompt"`.
- IndexedDB and Dexie: versioned stores, compound indexes, transaction boundaries, `useLiveQuery`.
- Micro React: `useSyncExternalStore`, React Compiler, event-loop scheduling.
- Vite pipeline: `vite:preloadError`, TDZ, plugin hooks, SRI, Brotli/Gzip compression.
- Concurrency: Web Locks, OPFS, Web Workers, OffscreenCanvas.
- Network: `AbortController`, refresh queue, SSE/WebSocket/NDJSON, Page Visibility, `sendBeacon`, CDN headers.
- Virtualization and observers: TanStack Virtual, Intersection/Resize/Mutation observers, CSS `@layer`, WebAuthn, WASM, file streams.
- Distributed state: MSW (overlap with architecture guide), Web Vitals RUM, PII scrubbing, CRDT, URL state, monorepo, Module Federation, canary/skew, WCAG.

### Verification additions and boundary fixes

- **`reactCompilerPreset`** is exported by `@vitejs/plugin-react` v6+ and requires `@rolldown/plugin-babel` plus `babel-plugin-react-compiler`.
- **Speculation Rules** replaces `<link rel="prerender">` but applies only to full-page navigations, not SPA route transitions.
- **React `<ViewTransition>`** is stable in React 19.3.
- **Dexie `resolve.dedupe`** is required for `useLiveQuery` reliability in Vite.
- **OPFS nuance:** plain OPFS VFS requires COOP/COEP; the SyncAccessHandle pool VFS does not.
- **WebSocket backpressure:** browser API has no drain event; enforce an application-level queue cap. Also guard `ws.readyState === WebSocket.OPEN` before `send()`, and attach an `open` listener to flush queued messages when the socket becomes writable.
- **Trusted Types** is enforced in Chromium and ignored elsewhere; tests must cover both paths.
- **Trusted Types policy creation must be guarded** at module load. `trustedTypes.createPolicy` throws a `ReferenceError` in Firefox/Safari/Node if the global is undefined. Guard the policy creation, not just the call site.
- **bfcache** is disabled by `Cache-Control: no-store` on the HTML response in Chromium, in addition to `unload` handlers.
- **LoAF** (`long-animation-frame`) is supported in Chromium; check `PerformanceObserver.supportedEntryTypes` before registering.
- **`Idempotency-Key`** requires a server-side dedupe store; it is a client + server contract, not a client-only feature. Generate the key **per logical submission**, not per component mount, or distinct submissions will be deduplicated together.
- **Boundary fix:** `refreshAccessToken` (in-tab `inFlight` dedupe) and `refreshTokenSingleFlight` (cross-tab Web Lock) both live in `src/lib/` and must not import from `features/`. The guide's boundary rules apply.
- **Boundary fix:** the 401 handler in `ApiService` (guide §7) calls `refreshTokenSingleFlight` (which internally calls `refreshAccessToken`); it does not import `authService` from the auth feature.
- **Refresh dedupe composition:** `authRefresh.ts` handles in-tab parallel 401s; `singleFlight.ts` handles cross-tab coordination and token rotation check. They are separate files with distinct responsibilities, not duplicates.

### Official references

- Vite build and plugin docs: https://vite.dev/guide/build.html
- Vite PWA: https://vite-pwa-org.netlify.app/
- MDN Web Locks API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API
- MDN BroadcastChannel: https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel
- MDN OPFS: https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system
- React `useSyncExternalStore`: https://react.dev/reference/react/useSyncExternalStore
- React Compiler: https://react.dev/learn/react-compiler
- React 19.3 ViewTransition: https://react.dev/blog/2025/09/09/react-19-3
- TanStack Virtual: https://tanstack.com/virtual/latest
- Dexie: https://dexie.org/
- Module Federation Vite: https://module-federation.io/
- web.dev INP: https://web.dev/articles/inp
- web.dev LoAF: https://web.dev/articles/long-animation-frames
- web.dev bfcache: https://web.dev/articles/bfcache
- MDN Trusted Types: https://developer.mozilla.org/en-US/docs/Web/API/Trusted_Types_API
- MDN Content Security Policy: https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP
- MDN SRI: https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity
- MDN WebSocket `readyState`: https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/readyState
- web.dev fetchpriority: https://web.dev/articles/fetch-priority
- IETF Idempotency-Key draft: https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/

---

## 11. Senior-level knowledge map (self-assessment)

Use this as a **self-assessment of breadth**. Checked means "I know this and could make an informed decision about it" — **not** "I must ship this." It is not a gate, not a mandate, and not a commitment to adopt anything.

### Established — worth knowing

- [ ] `useSyncExternalStore` used for external mutable stores.
- [ ] `vite:preloadError` handler installed before React mounts.
- [ ] `sessionStorage` reload guard prevents loops.
- [ ] `index.html` served with `Cache-Control: no-cache`.
- [ ] Hashed assets served with `immutable` caching.
- [ ] Pre-compressed `.br` and `.gz` variants served by the CDN.
- [ ] SRI on third-party `<script>` and `<link>` tags.
- [ ] Strict CSP header with hash-based `script-src`, `frame-ancestors 'none'`, `object-src 'none'`.
- [ ] Trusted Types policy creation guarded at module load (survives Firefox/Safari/Node).
- [ ] Trusted Types policy wraps `DOMPurify`; all `dangerouslySetInnerHTML` goes through it.
- [ ] BroadcastChannel logout and cache invalidation considered.
- [ ] Web Locks single-flight refresh uses a blocking request and checks whether the token was already rotated.
- [ ] `AbortController` used for search and route changes.
- [ ] Parallel `401` responses share one refresh promise; `.finally()` chained on the assigned promise.
- [ ] Page Visibility pauses polling; `sendBeacon` flushes telemetry.
- [ ] No `unload` listeners; `pagehide` + `pageshow.persisted` handled; IndexedDB closed on `pagehide`; `Permissions-Policy: unload=()` set.
- [ ] Large lists use TanStack Virtual with explicit height.
- [ ] Error boundaries have `resetKeys` recovery.
- [ ] `aria-live` regions are pre-mounted; modal focus trap and route focus implemented.
- [ ] `unhandledrejection` listener reports to Sentry.
- [ ] Hero image has `fetchpriority="high"`; below-the-fold images have `fetchpriority="low"` and `loading="lazy"`; ≤3 preconnect origins.
- [ ] Optimistic mutations roll back on error; `Idempotency-Key` generated **per submission** (not per mount) and reused on retry; server deduplicates.
- [ ] `tokenManager` and refresh helpers live in `src/lib/`, not in `features/`.
- [ ] `ApiService` 401 handler calls lib-level refresh, not `authService`.
- [ ] In-tab refresh dedupe (`authRefresh.ts`) and cross-tab refresh dedupe (`singleFlight.ts`) are separate files with distinct responsibilities.

### Situational — adopt when the product needs it

- [ ] Offline requirement is documented before adding Service Worker.
- [ ] `vite-plugin-pwa` uses `registerType: "prompt"`.
- [ ] IndexedDB schema has versioned migrations.
- [ ] `resolve.dedupe: ["dexie"]` is configured.
- [ ] Web Workers are used for CPU-heavy work when measured.
- [ ] WebSocket queue checks `readyState === WebSocket.OPEN` before `send()`, drains on `open`, and caps queue size.
- [ ] Sentry `beforeSend` scrubs PII.
- [ ] Analytics is gated behind consent.
- [ ] LoAF observer registered; summaries sent as breadcrumbs.
- [ ] Monorepo boundaries enforced if a monorepo is used.

### Advanced / explore — understand before committing

- [ ] React Compiler pilot measures skipped components.
- [ ] Speculation Rules only on MPA pages, not SPA routes.
- [ ] OPFS choice documented: plain VFS with COOP/COEP, or SAH pool without.
- [ ] Module Federation has a clear organizational owner.
- [ ] CRDT adoption has an explicit offline-collaboration requirement.

---

## Learning example

- [Do not lose what the user typed](examples/unsaved-input-and-new-releases.md): ask before leaving, and hold back an automatic reload while input is unsaved.
