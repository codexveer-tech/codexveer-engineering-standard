/// <reference types="vitest/config" />
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { defineConfig, loadEnv, type PluginOption } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root);
  const plugins: PluginOption[] = [tanstackRouter(), react(), tailwindcss()];

  if (mode === "development" && env.VITE_DEV_INSPECT === "true") {
    plugins.push({
      name: "optional-vite-plugin-inspect-loader",
      async config() {
        const { default: inspect } = await import("vite-plugin-inspect");
        return { plugins: [inspect()] };
      },
    });
  }

  const checkTypeScript = env.VITE_TSC_DEV_CHECK === "true";
  const checkEslint = env.VITE_ESLINT_DEV_CHECK === "true";
  if (mode === "development" && (checkTypeScript || checkEslint)) {
    plugins.push({
      name: "optional-vite-plugin-checker-loader",
      async config() {
        const { default: checker } = await import("vite-plugin-checker");
        return {
          plugins: [
            checker({
              typescript: checkTypeScript,
              eslint: checkEslint
                ? { lintCommand: 'eslint "./src/**/*.{ts,tsx}"' }
                : undefined,
            }),
          ],
        };
      },
    });
  }

  if (process.env.ANALYZE === "true") {
    // The analyzer is loaded by the npm script, so this branch remains synchronous.
    // Keeping the plugin import here is intentionally avoided in config evaluation.
    plugins.push({
      name: "bundle-visualizer-loader",
      async config() {
        const { visualizer } = await import("rollup-plugin-visualizer");
        return {
          plugins: [
            visualizer({
              filename: "dist/stats.html",
              template: "treemap",
              gzipSize: true,
              brotliSize: true,
              open: false,
            }),
          ],
        };
      },
    });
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
      css: true,
      restoreMocks: true,
      clearMocks: true,
      coverage: {
        enabled: true,
        provider: "v8",
        include: ["src/**/*.{ts,tsx}"],
        exclude: [
          "src/testing/**",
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
