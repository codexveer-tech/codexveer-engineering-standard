const configuredAuthMode = import.meta.env.VITE_AUTH_MODE ?? "cookie";

if (configuredAuthMode !== "cookie" && configuredAuthMode !== "bearer") {
  throw new Error('VITE_AUTH_MODE must be either "cookie" or "bearer".');
}

export const env = {
  apiUrl: import.meta.env.VITE_API_URL || "http://localhost:3000/api/",
  authMode: configuredAuthMode,
  isDevelopment: import.meta.env.DEV,
} as const;
