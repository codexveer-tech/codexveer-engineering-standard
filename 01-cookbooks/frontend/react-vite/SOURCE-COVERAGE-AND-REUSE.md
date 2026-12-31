# React + Vite Source Coverage and Reuse Register

**Audit date:** 31 December 2026  
**Applies to:** Codexveer React + Vite cookbook, Masterbook, learning path, starter and advanced laboratories  
**Policy:** Option A — selective reuse only when an explicit licence or permission supports the particular material.  
**Bulletproof React:** conceptual reference only; no source code, prose, diagrams, screenshots or other assets are to be copied.

This register makes the supplied resources traceable. It distinguishes ideas we intend to teach from material that may legally be reproduced. A source appearing here does **not** mean its article text, code block, diagram, screenshot or image is cleared for reuse.

## 1. Codexveer source-use policy

1. **Concepts and technical knowledge:** study, compare and explain in original Codexveer language and examples. Credit the relevant source.
2. **Article prose and structure:** do not copy paragraphs, distinctive phrasing, or a source's expressive presentation. We may learn from a teaching sequence, then create our own chapter progression.
3. **Code:** write Codexveer code by default. Reuse an exact snippet only where the snippet is covered by an explicit licence or written permission. Check the actual repository/file and preserve required copyright, licence and notice text.
4. **Diagrams, screenshots and images:** create original diagrams and capture our own screenshots. Reuse a specific asset only after checking the licence of that specific asset; a repository-level licence is not automatically proof that every third-party image in the repository is covered.
5. **Separate article and repository rights:** a licence on a GitHub repository does not automatically license the separately hosted article that links to it.
6. **Third-party libraries:** library licensing is separate from copying its documentation or examples. Evaluate package licence, compatibility, maintenance and product need before adding an optional dependency.
7. **Attribution:** link and credit sources even when we create original explanations. Attribution is not a substitute for permission.
8. **Uncertain or inaccessible sources:** mark them pending. Do not fill missing details from assumptions.

This is a conservative engineering workflow, not a legal opinion. If a specific reproduction is important and its permission is unclear, obtain permission or create a clean-room original equivalent.

## 2. Coverage status

| Status | Meaning |
|---|---|
| **Adopt — original** | The concept is in scope; Codexveer will write its own explanation and implementation. |
| **Adapt — verify** | The underlying idea is useful but must be checked against our stack, current platform behaviour or product requirements. |
| **Reuse permitted — selective** | A separately identified code repository or asset has an explicit licence. Reuse is optional and requires notice preservation. |
| **Conceptual only** | Use as a reference for ideas; do not copy the article's expression or assets. |
| **Pending source access** | The supplied page could not be inspected sufficiently. No claim is made about its unseen contents. |

## 3. Supplied-resource audit

### 1. Mastering Modern React + Vite Folder Structure

**Source:** [Mastering Modern React + Vite Folder Structure: A Production-Ready Guide for Scalable Applications](https://sandeshrathnayake.medium.com/mastering-modern-react-vite-folder-structure-a-production-ready-guide-for-scalable-applications-9ad8e233f8b9)

**Coverage to incorporate**
- Explain why folder architecture should grow with product and team complexity.
- Compare minimal, feature-first, layered/domain-oriented and larger multi-feature structures.
- Show feature boundaries, public entry points, naming conventions, import aliases and dependency direction.
- Explain when index/barrel files help and when they create cycles or hide dependencies.
- Show how to migrate a small application towards feature ownership without a disruptive rewrite.
- Include a complete, realistic feature walkthrough—not just an isolated folder tree.
- Cover component organisation, type/schema placement, tests, environment configuration and build/performance considerations.
- Discuss opinions such as component typing and file naming with trade-offs; do not turn a single author's preference into a universal rule.

**Codexveer destination:** Masterbook chapters 6–8 and 18; a feature-architecture walkthrough laboratory; the professional learning path.

**Reuse decision:** **Conceptual only.** No explicit article-level reuse licence was identified during this audit. Do not reproduce article prose, code, diagrams or screenshots. The article's *teaching progression* is the model: explain the problem, compare choices, show the structure, walk through a complete example, surface pitfalls, then show migration and testing.

### 2. Bulletproof React

**Source:** [Bulletproof React repository](https://github.com/alan2207/bulletproof-react) · [MIT licence](https://github.com/alan2207/bulletproof-react/blob/master/LICENSE)

**Coverage to incorporate conceptually**
- Feature-oriented ownership and narrow public interfaces.
- Separation of UI, API access, application state and reusable infrastructure.
- Explicit error handling, security awareness, testing and deployment discipline.
- Architecture as a set of trade-offs rather than a compulsory directory template.

**Codexveer destination:** chapters 6–9, 13–16 and the feature-architecture laboratory.

**Reuse decision:** **Conceptual only by explicit Codexveer policy.** Although the repository identifies an MIT licence, Codexveer will not copy its code, documentation, diagrams or screenshots. Its older example stack must not override our current React Router, TanStack Query, native fetch, MSW and Playwright choices. The chapter title and diagrams will use Codexveer's own terminology rather than implying that our implementation is a copy of this project.

### 3. Production-Ready React + Vite + TypeScript Boilerplate

**Source:** [Building a Production-Ready React + Vite + TypeScript Boilerplate: Architecture, Choices & DX Deep-Dive](https://dev.to/singhamandeep007/building-a-production-ready-react-vite-typescript-boilerplate-architecture-choices-dx-2i7l)  
**Separate code repository:** [react-vite-boilerplate](https://github.com/singhAmandeep007/react-vite-boilerplate) · [repository MIT licence](https://github.com/singhAmandeep007/react-vite-boilerplate/blob/main/LICENSE)

**Coverage to incorporate**
- Separate UI, routing, remote state, client state, API and mock boundaries.
- Explain the API service layer and the value of mocking at the network boundary.
- Discuss testing, development experience, package/tooling choices and release workflows.
- Compare the article's choices against Codexveer's approved stack rather than transplanting the boilerplate.

**Codexveer destination:** chapters 4–9 and 15–16; API-boundary and vertical-slice laboratories.

**Reuse decision:** Article content is **conceptual only**. The linked repository has a separately verified MIT licence, so individual code may be considered for selective reuse if a real need arises and the required notices are preserved. No direct code transplant is planned. Its router, state library, HTTP client and testing choices are not Codexveer defaults.

### 4. Five Advanced React Concepts Every Senior Frontend Engineer Should Know

**Source:** [5 Advanced React Concepts Every Senior Frontend Engineer Should Know](https://javascript.plainenglish.io/5-advanced-react-concepts-every-senior-frontend-engineer-should-know-50bad6925ffb)

**Concepts identified from the author's publicly indexed summary**
- Context optimisation and state isolation.
- Effects and race conditions.
- Memoisation and its trade-offs.
- Compound components and composition.
- Error boundaries and graceful degradation.

**Codexveer destination:** chapters 8–9 and 14; advanced React and component-design laboratories.

**Reuse decision:** **Conceptual only.** The article body was not accessible in this audit; the five items above are the concepts visible in the author's indexed summary, not a claim that every article detail has been reviewed. No prose, code or visuals will be copied. Add current React documentation as a separate technical source when explaining APIs such as Suspense, transitions, deferred values, optimistic updates, action state and the React Compiler.

### 5. Tree-Shaking: A Deep Dive

**Source:** [Tree-Shaking: A Deep Dive](https://dev.to/__whyd_rf/tree-shaking-a-deep-dive-337m)

**Coverage to incorporate**
- Why bundlers can remove unreachable or unused module code.
- Static ESM import/export graphs and the importance of static analysis.
- Package entry points and module format.
- The role and limits of package side-effect metadata.
- Side-effect-only imports and top-level side effects.
- How to prove what changed by inspecting the production output.

**Codexveer destination:** chapter 12; dedicated Vite 8 production-bundle laboratory.

**Reuse decision:** **Conceptual only.** DEV's site terms do not grant a general right to copy or modify article materials. Create original examples and diagrams. Avoid the oversimplification that named exports always tree-shake or that default exports cannot tree-shake.

### 6. Tree-Shaking in Vite: Clean, Lean, and Lightning-Fast Builds

**Source:** [Tree-Shaking in Vite: Clean, Lean, and Lightning-Fast Builds](https://javascript.plainenglish.io/tree-shaking-in-vite-clean-lean-and-lightning-fast-builds-c84b8e44fe42)

**Coverage to incorporate**
- How production bundling removes unused code.
- Dynamic imports and loading less-used features on demand.
- Bundle analysis and interpreting output rather than guessing.
- Practical import hygiene and the cost of unnecessary dependencies.
- Configuration examples must be revalidated for the current Vite/Rolldown release.

**Codexveer destination:** chapters 5 and 12; Vite 8 bundle-analysis laboratory.

**Reuse decision:** **Conceptual only.** No explicit article-level reuse licence was identified. The article predates our Vite 8 baseline; do not copy old Rollup-oriented configuration without checking current Vite documentation and plugin compatibility.

### 7. Understanding How Vite Works Under the Hood: esbuild + Rollup

**Source:** [Understanding How Vite Works Under the Hood: esbuild + Rollup](https://levelup.gitconnected.com/understanding-how-vite-works-under-the-hood-esbuild-rollup-f1c152599a9a)

**Coverage to incorporate**
- Development server and module-serving mental model.
- Native ESM and dependency optimisation.
- Hot Module Replacement (HMR) and update boundaries.
- Development versus production build responsibilities.
- How bundling, code splitting and output optimisation affect delivery.

**Codexveer destination:** chapter 5; an original Vite pipeline diagram and a dev-server/build investigation exercise.

**Reuse decision:** **Conceptual only, with a mandatory version correction.** The article explains the older esbuild-development/Rollup-production arrangement. Our Vite 8 material must instead explain the current Rolldown-based unified bundler and Oxc tooling. The old arrangement may appear only in a clearly labelled historical comparison. Do not copy article diagrams or configuration snippets.

### 8. Mastering React Error Boundaries

**Source:** [Mastering React Error Boundaries: A Complete Reference](https://levelup.gitconnected.com/mastering-react-error-boundaries-a-complete-reference-ef9b65ab90f4)

**Coverage to incorporate**
- What errors an Error Boundary can catch and what it cannot.
- Route-level and widget-level isolation.
- Fallback UI, retry/reset and graceful degradation.
- Logging useful diagnostic context without logging secrets or sensitive form data.
- Explicit error handling for event handlers, queries, mutations and asynchronous work outside the boundary.

**Codexveer destination:** chapter 14; an error-isolation and recovery laboratory integrated with React Router and feature components.

**Reuse decision:** **Conceptual only.** No explicit article-level reuse permission was identified. Write original implementation and tests. An Error Boundary helper library may be an optional lab choice, not a mandatory starter dependency.

### 9. JavaScript Broadcast Channel API Tab Sync with Fallbacks

**Source:** [JavaScript Broadcast Channel API Tab Sync with Fallbacks](https://www.sitepoint.com/javascript-broadcast-channel-api-tab-sync/)

**Coverage to incorporate**
- A typed message envelope with sender, timestamp/version and message identity.
- Feature detection and a deliberate unsupported-browser fallback.
- Self-message filtering and duplicate detection.
- Lifecycle cleanup, including page lifecycle/bfcache considerations.
- Conflict strategies only for state types where they are appropriate.
- Real multi-page browser testing and payload-rate considerations.

**Codexveer destination:** chapter 10 and chapter 22; cross-tab messaging laboratory.

**Reuse decision:** **Conceptual only.** No explicit article-level reuse licence was identified. Build our own smaller implementation. For authenticated product data, messages should usually announce invalidation or session events and cause each tab to reconcile with the canonical server—not broadcast tokens or private records. Last-write-wins is not a universal consistency strategy.

### 10. Building React Multi-Tab Sync: A Custom Hook with the BroadcastChannel API

**Source:** [Building React Multi-Tab Sync: A Custom Hook with the BroadcastChannel API](https://dev.to/idanshalem/building-react-multi-tab-sync-a-custom-hook-with-the-broadcastchannel-api-c6d)  
**Separate code repository:** [react-broadcast-sync](https://github.com/IdanShalem/react-broadcast-sync) · [repository MIT licence](https://github.com/IdanShalem/react-broadcast-sync/blob/main/LICENSE)

**Coverage to incorporate**
- Why naïve per-component channel creation creates duplicated listeners and lifecycle problems.
- Hook/provider abstraction and typed channel contracts.
- Cleanup, reconnect/failure handling and message validation.
- Deduplication, batching and state recovery as explicit design decisions.
- Integration with server-state invalidation.
- Tests that use actual browser tabs/pages instead of only mocked events.

**Codexveer destination:** chapter 10; BroadcastChannel hook/provider laboratory and Playwright cross-tab test suite.

**Reuse decision:** Article content is **conceptual only**. The separate repository is MIT-licensed and may be consulted for selective code reuse with its notice preserved, but Codexveer will produce its own implementation designed around Zod and TanStack Query. Do not introduce a second remote-data cache or add the external sync package to the starter without a justified need.

### 11. Fix Memory Problems — Chrome DevTools

**Source:** [Fix Memory Problems: Chrome DevTools](https://developer.chrome.com/docs/devtools/memory-problems)

**Coverage to incorporate**
- Heap snapshots and comparison of retained objects.
- Allocation instrumentation timeline and sampling.
- Detached DOM inspection.
- Diagnosing listener, timer, subscription and object-lifetime problems.
- Repeating a user journey to distinguish a real leak from expected temporary allocation.

**Codexveer destination:** chapter 12 and chapter 22; browser memory-profiling laboratory.

**Reuse decision:** **Technical reference; create original diagrams, instructions and screenshots.** The exercise will use a Codexveer demo application and screenshots captured from our own local DevTools session. Check the licence of any individual external image before considering reuse.

### 12. How to Detect & Manage React Memory Leaks With Ease

**Source:** [How to Detect & Manage React Memory Leaks With Ease](https://www.scichart.com/blog/react-memory-leak-detection/)

**Coverage to incorporate**
- Unremoved event listeners.
- Timers and intervals that survive component unmount.
- Unclosed subscriptions or WebSocket connections.
- Long-lived closures retaining objects.
- Third-party resources that need explicit disposal.
- Cleanup patterns and a before/after memory-profile exercise.

**Codexveer destination:** chapters 8, 12 and 22; memory-leak diagnosis laboratory.

**Reuse decision:** **Conceptual only.** No explicit reuse licence was identified. Do not introduce or depend on SciChart. Use small native browser/React examples and tools already in the approved stack.

### 13. Building Truly Offline-Capable Progressive Web Apps with Vite and Workbox

**Source:** [Building Truly Offline-Capable Progressive Web Apps (PWA) with Vite and Workbox](https://medium.com/@imarufs/building-truly-offline-capable-progressive-web-apps-pwa-with-vite-and-workbox-d9109f71f8bf)

**Coverage to incorporate**
- Why service-worker and Workbox behaviour must be tested in a production build.
- Pre-caching the application shell/assets.
- Runtime caching for appropriate resources.
- Verifying Cache Storage in browser DevTools.
- Manifest and installation behaviour.
- Cache lifecycle, stale assets and update safety.

**Codexveer destination:** chapters 10, 14, 16 and 22; optional React + Vite + Workbox PWA laboratory.

**Reuse decision:** **Conceptual only.** The supplied implementation is a Svelte + Vite + Workbox application, not a React starter. Recreate the workflow in React using an independently designed example. Do not copy the article text, code or diagrams. Workbox and the Vite PWA plugin have separate open-source licences; check the exact package version and peer compatibility with Vite 8 before adding anything.

### 14. React Service Worker Offline — NekoNote

**Source:** [React Service Worker Offline — NekoNote](https://neko-note.org/en/react-service-worker-offline-en/)

**Coverage to incorporate:** **Pending.** The supplied URL could not be retrieved during this audit, so its exact concepts, example sequence, code, diagrams and claims have not been verified.

**Codexveer destination:** provisionally chapters 10, 14 and 22, only after the source content has been inspected. General service-worker material from other accessible references is not being attributed to this page.

**Reuse decision:** **Pending source access.** No content from this page will be reproduced or represented as reviewed. To close this source-coverage gap, provide an accessible alternate URL or the article text/screenshots. We can continue with the other verified sources in the meantime.

### 15. IndexedDB: A Comprehensive Overview for Frontend Developers

**Source:** [IndexedDB: A Comprehensive Overview for Frontend Developers](https://medium.com/@shashika.silva88/indexeddb-a-comprehensive-overview-for-frontend-developers-6b47a9f32e23)

**Coverage to incorporate**
- IndexedDB purpose and comparison with simpler browser storage.
- Databases, object stores, records, keys, indexes and cursors.
- Opening a database and handling version upgrades.
- Read-only and read-write transactions.
- CRUD operations and index/range queries.
- Browser quota, persistence and eviction limitations.
- Practical local-draft/offline-data design and synchronisation boundaries.

**Codexveer destination:** chapters 10 and 22; native IndexedDB and/or Dexie laboratory.

**Reuse decision:** **Conceptual only.** No explicit article-level reuse licence was identified. Recreate the examples and diagrams. Keep durable local/offline data separate from TanStack Query's canonical remote-data cache; document the sync and conflict policy rather than silently creating a second remote cache.

### 16. Dexie.js Design Documentation

**Source:** [Dexie.js — Design](https://dexie.org/docs/Tutorial/Design) · [Dexie.js repository licence](https://github.com/dexie/Dexie.js/blob/master/LICENSE)

**Coverage to incorporate**
- Database instance and schema declaration.
- Object stores, primary keys and indexes.
- Versioned schema changes and migrations.
- Transaction scope, atomicity and failure behaviour.
- React observation using Dexie live queries where appropriate.
- Local outbox/synchronisation pattern and explicit conflict handling.

**Codexveer destination:** chapters 10 and 22; optional Dexie + React offline-data laboratory.

**Reuse decision:** **Use as technical documentation; write Codexveer examples.** Dexie itself is distributed under Apache-2.0, but that library licence does not by itself establish permission to reproduce every piece of documentation prose or image. The package remains optional, and its version/licence/maintenance status must be checked before use.

## 4. Source coverage → chapter map

| Masterbook area | Source(s) informing it | Required Codexveer depth |
|---|---|---|
| Ch. 4–5: Stack, setup and Vite | 3, 6, 7 | Approved setup, Vite 8/Rolldown/Oxc pipeline, HMR, dependency optimisation, config trade-offs, production build inspection |
| Ch. 6–8: Architecture and components | 1, 2, 3, 4 | Feature-first structure, public APIs, imports/aliases, component contracts, composition, context isolation, complete feature and migration walkthrough |
| Ch. 9: State, API and effects | 3, 4, 10 | Effect lifecycle/races, cancellation, canonical server-state cache, API validation, context boundaries and state ownership |
| Ch. 10: Realtime/offline | 2, 9, 10, 13, 14, 15, 16 | Typed cross-tab messages, cleanup, fallbacks, real multi-page tests, PWA/offline design and IndexedDB/Dexie practice |
| Ch. 12: Performance | 1, 5, 6, 7, 11, 12 | Tree shaking, code splitting, bundle analysis, Vite 8 output, React profiling, memory investigation and measurable budgets |
| Ch. 13–14: Security/reliability | 2, 4, 8, 9, 10, 13, 14 | Error isolation/recovery, precise async handling, stale deployment behaviour, privacy-safe cross-tab messaging and offline security |
| Ch. 15–16: Testing/delivery | 1, 3, 8, 9, 10, 11, 13 | Unit/component, network-boundary and browser tests; production PWA preview checks; memory and bundle regression workflows |
| Ch. 18–19, 22: Dependencies/browser capabilities | 1, 3, 6, 9, 13, 15, 16 | Package selection, API compatibility, browser feature detection, storage choice and evidence-based optional tooling |
| Learning path/capstone | All accessible sources | Ordered practical exercises, source traceability, code-review scenarios and interview preparation |

## 5. Gaps in the current Codexveer material

The existing Masterbook already introduces architecture, BroadcastChannel, Web Locks, realtime transports, offline/PWA concerns, Error Boundaries, performance, browser storage and testing. These are not missing topics. The gaps are mostly the absence of complete, tested, integrated walkthroughs.

| Priority | Gap to close | Deliverable |
|---|---|---|
| P0 | Vite 8 toolchain and current build internals | Original pipeline diagram, concepts, verified config and build inspection |
| P0 | Tree-shaking and bundle analysis | Before/after production-build lab; explain ESM graph, side effects and dynamic imports |
| P0 | Folder-architecture teaching depth | A complete Codexveer feature example, boundary rules, import aliases, migration and circular-dependency diagnosis |
| P0 | Advanced React concepts | Render/effect model, race conditions, context isolation, composition, memoisation trade-offs and error handling |
| P0 | Error Boundary implementation | Route/widget-level recovery and tests; no unnecessary baseline dependency |
| P0 | BroadcastChannel production pattern | Typed schema, lifecycle cleanup, dedupe, safe fallback decision and TanStack Query invalidation |
| P0 | Cross-tab integration tests | Playwright browser pages/contexts and reliable listener-ready synchronisation |
| P1 | Memory-leak investigation | Intentionally leaky demo, heap snapshot and allocation investigation, fix and regression proof |
| P1 | IndexedDB/Dexie implementation | Optional schema, migration, transaction and local outbox lab |
| P1 | Workbox PWA implementation | Optional React implementation with production preview, Cache Storage inspection and update strategy |
| P1 | Source and lab integration | Each chapter contains its diagrams, code walkthrough and links to its runnable lab |
| P0 | Same-file and cross-file anchor validation | Upgrade the Markdown checker to verify actual heading fragments as well as paths |
| P1 | External source-link review | Manually verify supplied source links and add a periodic review for links that can change |

P0 means the work is foundational for the requested learning system; P1 means it follows without changing the approved starter baseline.

## 6. Practical laboratory plan

Keep these as separate, optional, runnable projects or self-contained exercises. Do not add every specialised dependency to `starters/react-vite`.

| Lab | Implementation | Expected verification |
|---|---|---|
| L01 — Feature architecture | A realistic feature with API, schema, page, components and public entry point | Import-boundary review, tests and a small migration exercise |
| L02 — Vite 8 build pipeline | Inspect dev transforms, dependency optimisation and production output | Build logs, output inspection and version-correct configuration |
| L03 — Tree shaking | Compare unused/side-effectful imports and lazy-loaded modules | Bundle report and before/after output evidence |
| L04 — Advanced React patterns | Context isolation, composition, effects/races and modern APIs | Component tests and profiler observations |
| L05 — Error recovery | Route and widget Error Boundaries with reset and explicit async errors | Failure-injection tests |
| L06 — Cross-tab coordination | Zod message contract, BroadcastChannel lifecycle and safe invalidation | Playwright two-page/tab tests |
| L07 — Memory leak clinic | Listener, timer, subscription and retained-object leaks | Heap snapshots and a verified cleanup |
| L08 — IndexedDB/Dexie | Local drafts/tasks, schema versioning and transactions | Migration, transaction and persistence tests |
| L09 — Workbox PWA | React + Vite offline shell and selected runtime caches | Production preview, offline reload and Cache Storage inspection |
| L10 — Production capstone | A product-style multi-feature application applying selected capabilities | Full quality gates, performance/accessibility review and handover |

Every lab's explanation and its principal diagram must also appear in the related Masterbook chapter. The lab directory contains executable files, not a substitute for chapter documentation.

## 7. Editorial template for every substantial chapter

Each major chapter should use this teaching sequence:

1. **The problem:** a concrete situation the engineer recognises.
2. **The idea:** a plain-language explanation before jargon.
3. **The decision:** when to use the approach and when not to.
4. **The diagram:** an original flow or architecture diagram located in this chapter.
5. **The smallest example:** enough code to isolate the idea.
6. **The Codexveer implementation:** a realistic example using the approved baseline.
7. **Bad pattern / better pattern:** show the trade-off, not just a rule.
8. **Testing and diagnosis:** commands, browser tools, expected evidence and failure cases.
9. **Security, accessibility and performance:** relevant cross-cutting concerns.
10. **Hands-on exercise:** task, constraints, acceptance criteria and expected result.
11. **Interview practice:** foundational, intermediate and senior scenario/code-review questions with answer outlines.
12. **References:** official documentation first, then the supplied source(s), with last-reviewed date.

Do not force every heading into a short reference page. The complete template is for substantial chapters and labs; a focused page can remain concise.

## 8. Navigation and link-quality requirements

The current documentation checker validates relative Markdown/MDX paths and website source routes, but it skips fragments beginning with `#` and removes fragments before validating a target. It therefore does not prove that a same-file or cross-file heading anchor exists.

Required improvements:
- Validate same-file anchors such as `#section-name`.
- Validate relative-file anchors such as `./other-chapter.md#section-name`.
- Support explicit heading IDs such as `{#ch-12}`.
- Derive normal Markdown heading slugs consistently, including duplicate headings.
- Ignore links inside fenced code examples and handle encoded fragment text.
- Keep the existing canonical `/source/...` website-route resolution.
- Add fixtures/tests for valid and invalid same-file, cross-file and website-route anchors.
- Make every lab link bidirectional: chapter → lab and lab → chapter.
- Keep external URL checks separate from the deterministic local link gate, or make them scheduled/advisory so a transient third-party outage does not randomly break every documentation pull request.

## 9. Technical currency and verification rules

- The React + Vite baseline remains the approved source of truth; a source article does not override it.
- Vite explanations must match the installed Vite major version. For Vite 8, explain Rolldown and Oxc; label the esbuild/Rollup arrangement as historical.
- Check plugin peer dependencies, Node requirements and licence before adding a Vite plugin.
- Do not add Zustand, a second server-state cache, another router, another HTTP client, Dexie, Workbox or an Error Boundary package to the core starter merely because a source uses it.
- Keep example dependencies optional and document exactly why each one is needed.
- Every runnable lab must pin compatible dependencies and pass the repository's frozen install, typecheck, lint, tests and build checks; browser-based labs must run the relevant Playwright checks.
- Add a source-reviewed date and recheck fast-changing package/API facts at implementation time.

## 10. Official technical references to pair with the supplied material

The supplied articles provide useful teaching prompts and engineering scenarios. For current implementation facts, pair them with maintained primary documentation:

- [Vite 8 announcement](https://vite.dev/blog/announcing-vite8)
- [Vite migration guide](https://vite.dev/guide/migration)
- [Vite build options](https://vite.dev/config/build-options)
- [React documentation](https://react.dev/learn)
- [React Error Boundaries](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary)
- [MDN Broadcast Channel API](https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API)
- [MDN IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
- [Chrome DevTools Memory](https://developer.chrome.com/docs/devtools/memory-problems)
- [Workbox documentation](https://developer.chrome.com/docs/workbox)
- [Dexie documentation](https://dexie.org/docs/)
- [Playwright multi-page testing](https://playwright.dev/docs/pages)

## 11. Licence and access references checked

- [Medium Terms of Service](https://help.medium.com/hc/en-us/articles/213481318-Medium-Terms-of-Service) — Medium states that the content licence granted to Medium applies to its Services and does not grant permissions outside those Services.
- [DEV Community Terms](https://dev.to/terms) — the site terms describe a limited personal, non-commercial transitory viewing licence for site materials.
- [Amandeep Singh's boilerplate MIT licence](https://github.com/singhAmandeep007/react-vite-boilerplate/blob/main/LICENSE) — applies to that repository, not automatically to its separately hosted article or third-party assets.
- [Idan Shalem's React broadcast sync MIT licence](https://github.com/IdanShalem/react-broadcast-sync/blob/main/LICENSE) — applies to that repository, not automatically to its separately hosted article or third-party assets.
- [Dexie.js Apache-2.0 licence](https://github.com/dexie/Dexie.js/blob/master/LICENSE) — applies to the Dexie project under its licence terms.
- [Workbox repository licence](https://github.com/GoogleChrome/workbox/blob/main/LICENSE) and [Vite PWA plugin licence](https://github.com/vite-pwa/vite-plugin-pwa/blob/main/LICENSE) — check the exact dependency version and its transitive dependencies before a lab adopts them.
- [Bulletproof React MIT licence](https://github.com/alan2207/bulletproof-react/blob/master/LICENSE) — recorded for transparency; excluded from direct reuse by Codexveer policy.

**Audit limitation:** this register accounts for all 16 supplied URLs. The advanced-React article was not directly accessible, so its coverage uses the author's indexed five-topic summary. The NekoNote page was also inaccessible, and its contents remain pending. Neither inaccessible page is treated as fully reviewed.


## 12. Implementation record

**Implemented in the current learning-system branch:**
- The Masterbook chapters contain original Vite 8, feature-architecture, advanced React, cross-tab, tree-shaking, memory, Error Boundary, IndexedDB and PWA sections with diagrams at the point of explanation.
- The separate [advanced workbench](../../../../labs/react-vite/workbench/README.md) provides the runnable exercises.
- The [optional Workbox/Dexie extensions](../../../../labs/react-vite/workbench/OPTIONAL-WORKBOX.md) remain outside the baseline lab dependencies.
- The professional learning path now points to the actual exercises.
- The documentation checker validates paths and heading anchors, with focused Node built-in tests and a dedicated workbench CI workflow.

**Still pending:** direct inspection of the NekoNote service-worker article and the full advanced-React article. The register does not claim that those two inaccessible article bodies have been completely audited. Further focused exercises may be added if their accessible content reveals a distinct concept not already represented.
