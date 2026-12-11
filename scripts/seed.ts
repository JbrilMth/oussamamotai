import { loadProjectEnv } from "./load-env";
import {
  getDatabaseConfig,
  getRawDb,
  runMigrations,
  seedFromJson,
} from "../lib/db/client";

loadProjectEnv();

async function main() {
  const config = getDatabaseConfig();
  console.log(`Seeding portfolio data on ${config.dialect}...`);
  const db = getRawDb();
  try {
    await runMigrations(db);
    const result = await seedFromJson(db);
    console.log(
      `Seed complete: settingsInserted=${result.settingsInserted}, projectsInserted=${result.projectsInserted}, projectsSkipped=${result.projectsSkipped}`
    );
  } finally {
    await db.close();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
