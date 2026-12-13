import "./load-env";
import { connectSequelize } from "../lib/db/sequelize";
import sequelize from "../lib/db/sequelize";

async function columnExists(table: string, column: string) {
  const [rows] = await sequelize.query(
    `SELECT COUNT(*) as count
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    { replacements: [table, column] }
  );
  const row = Array.isArray(rows) ? (rows[0] as any) : null;
  return Number(row?.count ?? 0) > 0;
}

async function addColumnIfMissing(table: string, column: string, definition: string) {
  if (await columnExists(table, column)) return;
  await sequelize.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
  console.log(`Added column ${table}.${column}`);
}

async function main() {
  await connectSequelize();

  // Create missing tables only. Never drops or alters existing production data.
  await sequelize.sync();

  // Safe additive column migrations for existing databases.
  await addColumnIfMissing("routes", "isActive", "TINYINT(1) NOT NULL DEFAULT 1");
  await addColumnIfMissing("vehicles", "image", "VARCHAR(255) NULL");

  // SEO fields (additive, safe defaults, preserves existing records)
  const routeSeoCols: Array<[string, string]> = [
    ["metaTitle", "VARCHAR(255) NULL"],
    ["metaDescription", "TEXT NULL"],
    ["canonicalUrl", "VARCHAR(500) NULL"],
    ["focusKeyword", "VARCHAR(255) NULL"],
    ["seoContent", "TEXT NULL"],
    ["ogImage", "VARCHAR(500) NULL"],
    ["isIndexable", "TINYINT(1) NOT NULL DEFAULT 1"],
    ["seoSchemaEnabled", "TINYINT(1) NOT NULL DEFAULT 1"],
  ];
  for (const [col, def] of routeSeoCols) await addColumnIfMissing("routes", col, def);

  const citySeoCols: Array<[string, string]> = [
    ["metaTitle", "VARCHAR(255) NULL"],
    ["metaDescription", "TEXT NULL"],
    ["canonicalUrl", "VARCHAR(500) NULL"],
    ["focusKeyword", "VARCHAR(255) NULL"],
    ["seoContent", "TEXT NULL"],
    ["ogImage", "VARCHAR(500) NULL"],
    ["isIndexable", "TINYINT(1) NOT NULL DEFAULT 1"],
    ["seoSchemaEnabled", "TINYINT(1) NOT NULL DEFAULT 1"],
  ];
  for (const [col, def] of citySeoCols) await addColumnIfMissing("cities", col, def);

  console.log("Migration complete.");
  process.exit(0);
}

main().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
