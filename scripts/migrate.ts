import { getDatabaseConfig, getRawDb, runMigrations } from "../lib/db/client";

async function main() {
  const config = getDatabaseConfig();
  console.log(`Running migrations on ${config.dialect}...`);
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
