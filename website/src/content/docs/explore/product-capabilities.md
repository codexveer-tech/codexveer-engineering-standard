---
title: Product capabilities
description: Reusable capability areas that shape frontend product architecture.
---

Product capabilities are selected from actual user and business requirements. They are not installed as a fixed package bundle.

| Capability | Frontend considerations |
|---|---|
| Authentication UX | Session states, route protection UX, error recovery; server remains the permission authority |
| Search and filtering | Shareable URL state, pagination, empty states and debouncing |
| Data tables | Sorting, column visibility, keyboard support and virtualization only when needed |
| Forms and workflows | React Hook Form, Zod, validation feedback and accessible controls |
| Analytics interfaces | Chart semantics, data density, loading and export behaviour |
| Files and imports | File-size limits, progress, validation and clear failure recovery |
| Notifications | User preference, accessible announcement and deduplication |
| Realtime collaboration | Event freshness, reconnects, cross-tab behaviour and conflict design |
| Offline operation | Explicit sync policy, IndexedDB ownership and conflict handling |
| AI interfaces | Streaming, cancellation, citations, human confirmation and safe rendering |

See the [canonical frontend standard](/source/00-approved-standards/frontend-standard/) and [React + Vite Masterbook](/engineering/react-vite/).
