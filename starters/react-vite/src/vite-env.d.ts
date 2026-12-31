/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_AUTH_MODE?: "cookie" | "bearer";
  readonly VITE_DEV_INSPECT?: string;
  readonly VITE_TSC_DEV_CHECK?: string;
  readonly VITE_ESLINT_DEV_CHECK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
