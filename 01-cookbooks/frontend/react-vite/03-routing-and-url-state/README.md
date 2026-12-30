# Routing and URL State

Defaults:
- React Router Data Mode for React + Vite route composition.
- nuqs first for substantial shareable URL state.
- Native router search params when the state is small and nuqs adds no value.
- TanStack Query remains the remote-data cache.

| Concern | Owner |
|---|---|
| Route tree, navigation, nested layouts | React Router |
| Shareable search/filter/sort/page/view | URL via nuqs |
| API responses and cache | TanStack Query |
| Temporary open/closed UI | React state |

A CRM contacts list might use ?q=maya&status=active&page=2. nuqs parses and serialises the state; parsed values form part of the TanStack Query key; the feature API module requests the matching page.

Avoid duplicating filters in local state and the URL, putting sensitive data in query strings, or using route loaders and Query as competing caches for the same records.

In Next.js applications use Next.js routing. nuqs has a Next.js adapter; React Router is not the default there.
