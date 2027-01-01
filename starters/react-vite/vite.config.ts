/// <reference types="vitest/config" />
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { visualizer } from "rollup-plugin-visualizer";
import { defineConfig, type PluginOption } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  const plugins: PluginOption[] = [tanstackRouter(), react(), tailwindcss()];

  if (process.env.ANALYZE === "true") {
    plugins.push(
      visualizer({
        filename: "dist/stats.html",
        template: "treemap",
        gzipSize: true,
        brotliSize: true,
        open: false,
      }),
    );
  }

  return {
    root,
    plugins,
    resolve: { alias: { "@": path.resolve(root, "src") } },
    server: { port: 3000, open: true },
    optimizeDeps: { include: ["react", "react-dom", "@tanstack/react-query"] },
    build: {
      target: "es2022",
      sourcemap: mode === "production" ? "hidden" : true,
      chunkSizeWarningLimit: 1000,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: "vendor-react", test: /node_modules[\\/](react|react-dom)[\\/]/ },
              { name: "vendor-tanstack", test: /node_modules[\\/]@tanstack[\\/]/ },
              { name: "vendor-ui", test: /node_modules[\\/](@radix-ui|lucide-react)[\\/]/ },
            ],
          },
        },
      },
    },
    test: {
      include: ["src/**/*.test.ts", "src/**/*.test.tsx", "src/**/*.spec.ts", "src/**/*.spec.tsx"],
      exclude: ["e2e/**", "**/node_modules/**", "**/dist/**"],
      environment: "jsdom",
      setupFiles: ["./src/testing/setup.ts"],
      // Tests set their own sign-in mode, so a local .env cannot change the result.
      env: { VITE_AUTH_MODE: "cookie" },
      css: true,
      restoreMocks: true,
      clearMocks: true,
      coverage: {
        enabled: true,
        provider: "v8",
        include: ["src/**/*.{ts,tsx}"],
        exclude: [
          "src/app/App.tsx",
          "src/app/query-client.ts",
          "src/app/router.tsx",
          "src/routes/**",
          "src/main.tsx",
          "src/mocker/**",
          "src/testing/**",
          "src/types/**",
          "src/vite-env.d.ts",
          "src/features/auth/pages/**",
          "**/*.stories.tsx",
          "**/*.test-d.ts",
          "src/routeTree.gen.ts",
        ],
        reporter: ["text", "html"],
        thresholds: { statements: 70 },
      },
    },
  };
});
