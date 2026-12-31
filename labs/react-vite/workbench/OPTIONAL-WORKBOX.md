# Optional Workbox/PWA and Dexie Extensions

This extension is deliberately separate from the runnable baseline workbench. Install extra packages only in a project that needs the capability.

## Workbox through vite-plugin-pwa

**Version checked for this edition:** vite-plugin-pwa 2.0.0. Its published package metadata includes Vite 8 in the peer dependency range and Node 20.19.0 or newer. It declares Workbox dependencies/peers. Recheck exact package metadata, peer requirements, Node version and security advisories before installation.

The plugin has an MIT licence. Workbox packages have their own licence notices and dependency tree.

~~~bash
pnpm add -D vite-plugin-pwa@2.0.0
pnpm add workbox-window@7.4.1
~~~

Then add the plugin in vite.config.ts:

~~~ts
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      manifest: {
        name: 'Codexveer Workbench',
        short_name: 'Codexveer',
        start_url: '/',
        display: 'standalone',
        theme_color: '#10283a',
      },
    }),
  ],
});
~~~

This is an integration starting point, not a complete cache policy. Use Workbox precaching for versioned build assets. Keep private API responses and mutations network-only unless a separately reviewed product policy proves safe. Use the React registration integration to display an update prompt; do not silently reload users with unsaved work.

Official guides:
- [vite-plugin-pwa React integration](https://vite-pwa-org.netlify.app/frameworks/react)
- [injectManifest strategy](https://vite-pwa-org.netlify.app/guide/inject-manifest)
- [Workbox caching strategies](https://developer.chrome.com/docs/workbox/caching-strategies-overview)

## Optional Dexie integration

Dexie is an Apache-2.0-licensed IndexedDB wrapper. Keep it inside the offline data feature only when schema declarations, transaction helpers and observable local queries materially simplify the application.

~~~bash
pnpm add dexie@4.4.7
~~~

Use it only for local persistence/local-first records. Do not mirror TanStack Query remote records into Dexie as a second cache without documenting ownership, freshness, invalidation and conflict behaviour.

Official guide: [Dexie design tutorial](https://dexie.org/docs/Tutorial/Design).
