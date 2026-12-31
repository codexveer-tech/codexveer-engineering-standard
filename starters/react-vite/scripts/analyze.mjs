import { spawn } from "node:child_process";

const child = spawn("pnpm", ["build"], {
  stdio: "inherit",
  env: { ...process.env, ANALYZE: "true" },
  shell: process.platform === "win32",
});

child.on("error", (error) => {
  console.error("Unable to start pnpm build:", error);
  process.exitCode = 1;
});
child.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
