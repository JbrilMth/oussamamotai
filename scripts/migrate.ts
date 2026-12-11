import { loadProjectEnv } from "./load-env";
import { getDatabaseConfig, getRawDb, runMigrations } from "../lib/db/client";

loadProjectEnv();

async function main() {
  const config = getDatabaseConfig();
  console.log(`Running additive migrations on ${config.dialect}...`);
  const db = getRawDb();
  try {
    await runMigrations(db);
    console.log("Migrations complete.");
  } finally {
    await db.close();
  }
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
