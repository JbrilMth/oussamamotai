import { createRequire } from "node:module";

/**
 * Loads .env.local / .env when running standalone CLI scripts (tsx scripts/*).
 */
export function loadProjectEnv(): void {
  const req = createRequire(import.meta.url);
  try {
    const nextPkg = req.resolve("next/package.json");
    const nextReq = createRequire(nextPkg);
    const { loadEnvConfig } = nextReq("@next/env") as {
      loadEnvConfig: (dir: string) => void;
    };
    loadEnvConfig(process.cwd());
  } catch {
    // Fall back to existing process.env if @next/env is unavailable
  }
}
