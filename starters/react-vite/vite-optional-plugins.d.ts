declare module "vite-plugin-inspect" {
  import type { Plugin } from "vite";
  const inspect: () => Plugin;
  export default inspect;
}

declare module "vite-plugin-checker" {
  import type { Plugin } from "vite";
  const checker: (options: {
    typescript?: boolean;
    eslint?: { lintCommand: string } | undefined;
  }) => Plugin;
  export default checker;
}
