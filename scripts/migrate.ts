import "./load-env";
import { DataTypes, type DataType } from "sequelize";
import { createSequelize, getDatabaseDialect } from "../lib/db/sequelize";

type ColumnDefinition = {
  type: DataType;
  allowNull?: boolean;
  defaultValue?: unknown;
};

// Additive column migrations for existing databases. Definitions are expressed
// with Sequelize data types so the query interface emits the right SQL for both
// MySQL and PostgreSQL.
const ADDITIVE_COLUMNS: Array<{
  table: string;
  column: string;
  definition: ColumnDefinition;
}> = [
  { table: "routes", column: "isActive", definition: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true } },
  { table: "vehicles", column: "image", definition: { type: DataTypes.STRING, allowNull: true } },

  { table: "routes", column: "metaTitle", definition: { type: DataTypes.STRING, allowNull: true } },
  { table: "routes", column: "metaDescription", definition: { type: DataTypes.TEXT, allowNull: true } },
  { table: "routes", column: "canonicalUrl", definition: { type: DataTypes.STRING, allowNull: true } },
  { table: "routes", column: "focusKeyword", definition: { type: DataTypes.STRING, allowNull: true } },
  { table: "routes", column: "seoContent", definition: { type: DataTypes.TEXT, allowNull: true } },
  { table: "routes", column: "ogImage", definition: { type: DataTypes.STRING, allowNull: true } },
  { table: "routes", column: "isIndexable", definition: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true } },
  { table: "routes", column: "seoSchemaEnabled", definition: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true } },

  { table: "cities", column: "metaTitle", definition: { type: DataTypes.STRING, allowNull: true } },
  { table: "cities", column: "metaDescription", definition: { type: DataTypes.TEXT, allowNull: true } },
  { table: "cities", column: "canonicalUrl", definition: { type: DataTypes.STRING, allowNull: true } },
  { table: "cities", column: "focusKeyword", definition: { type: DataTypes.STRING, allowNull: true } },
  { table: "cities", column: "seoContent", definition: { type: DataTypes.TEXT, allowNull: true } },
  { table: "cities", column: "ogImage", definition: { type: DataTypes.STRING, allowNull: true } },
  { table: "cities", column: "isIndexable", definition: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true } },
  { table: "cities", column: "seoSchemaEnabled", definition: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true } },
];

async function columnExists(
  sequelize: ReturnType<typeof createSequelize>,
  table: string,
  column: string,
) {
  try {
    const description = await sequelize.getQueryInterface().describeTable(table);
    return Object.keys(description).some(
      (name) => name.toLowerCase() === column.toLowerCase(),
    );
  } catch {
    // Table does not exist yet; sync() creates it just before this runs.
    return false;
  }
}

async function main() {
  const dialect = getDatabaseDialect();
  const direct = process.env.NODE_ENV === "production";
  const sequelize = createSequelize({ direct });

  console.log(
    `Initializing ${dialect === "postgres" ? "PostgreSQL" : "MySQL"} schema` +
      (direct ? " (direct/unpooled connection)" : " (local connection)") +
      "...",
  );

  await sequelize.authenticate();

  // Create only missing tables. Never drops or alters existing data, and never
  // uses sync({ force: true }) / sync({ alter: true }).
  await sequelize.sync({ alter: false });

  // Safe additive column migrations for existing databases.
  for (const { table, column, definition } of ADDITIVE_COLUMNS) {
    if (await columnExists(sequelize, table, column)) continue;
    await sequelize.getQueryInterface().addColumn(table, column, definition);
    console.log(`Added column ${table}.${column}`);
  }

  console.log("Migration complete.");
  await sequelize.close();
  process.exit(0);
}

main().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
