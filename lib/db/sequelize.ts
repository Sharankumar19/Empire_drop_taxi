import "reflect-metadata";
import { Sequelize } from "sequelize-typescript";
import {
  Vehicle, City, Route, Driver, Booking, Review, BlogPost, Enquiry,
  Setting, AdminUser, BookingStatusHistory, PopularTrip, HeroBanner,
} from "../../models";

export type DatabaseDialect = "mysql" | "postgres";

const MODELS = [
  Vehicle, City, Route, Driver, Booking, Review, BlogPost, Enquiry,
  Setting, AdminUser, BookingStatusHistory, PopularTrip, HeroBanner,
];

const isProduction = () => process.env.NODE_ENV === "production";

function readingEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

/**
 * Which database the current environment must use.
 *
 * - production  -> PostgreSQL (Neon) via DATABASE_URL
 * - everything else -> MySQL (local development)
 *
 * A contradicting DB_DIALECT fails loudly instead of silently falling back.
 */
export function getDatabaseDialect(): DatabaseDialect {
  const declared = readingEnv("DB_DIALECT")?.toLowerCase();

  if (isProduction()) {
    if (declared && declared !== "postgres" && declared !== "postgresql") {
      throw new Error(
        `Refusing to start: NODE_ENV=production requires PostgreSQL, but DB_DIALECT is "${declared}". ` +
          `Remove DB_DIALECT or set it to "postgres".`,
      );
    }
    return "postgres";
  }

  if (declared && declared !== "mysql" && declared !== "mysql2" && declared !== "mariadb") {
    throw new Error(
      `Refusing to start: NODE_ENV is not "production", so the app uses local MySQL, ` +
        `but DB_DIALECT is "${declared}". Set DB_DIALECT=mysql (or unset it).`,
    );
  }
  return "mysql";
}

function mysqlOptions() {
  return {
    dialect: "mysql" as const,
    host: readingEnv("DB_HOST") ?? "localhost",
    port: Number(readingEnv("DB_PORT") ?? 3306),
    database: readingEnv("DB_NAME") ?? "empire_drop_taxi",
    username: readingEnv("DB_USER") ?? "root",
    password: readingEnv("DB_PASSWORD") ?? "root",
    logging: readingEnv("DB_LOGGING") === "true" ? console.log : false,
    pool: {
      max: Number(readingEnv("DB_POOL_MAX") ?? 10),
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  };
}

function postgresOptions(direct: boolean) {
  // Normal application traffic uses the pooled Neon URL. Only direct
  // migration/init scripts opt into the unpooled URL.
  const databaseUrl = direct
    ? readingEnv("DATABASE_URL_UNPOOLED") ?? readingEnv("DATABASE_URL")
    : readingEnv("DATABASE_URL");

  if (!databaseUrl) {
    throw new Error(
      `Production database is not configured: set ${direct ? "DATABASE_URL_UNPOOLED (or DATABASE_URL)" : "DATABASE_URL"} ` +
        `to the Neon PostgreSQL connection string.`,
    );
  }

  const sslDisabled = /[?&]sslmode=disable(?:&|$)/.test(databaseUrl);

  return {
    url: databaseUrl,
    dialect: "postgres" as const,
    logging: readingEnv("DB_LOGGING") === "true" ? console.log : false,
    // Neon requires SSL. `sslmode=require` in the URL already enables it, but
    // setting it explicitly keeps SSL on when a URL omits the parameter.
    dialectOptions: sslDisabled
      ? {}
      : { ssl: { require: true, rejectUnauthorized: false } },
    pool: {
      // Neon's pooled endpoint already multiplexes connections, so serverless
      // instances should keep their own pool small.
      max: Number(readingEnv("DB_POOL_MAX") ?? 3),
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  };
}

/**
 * Create a Sequelize instance for the current environment.
 * `direct` is only for scripts that need a non-pooled connection in production.
 */
export function createSequelize({ direct = false }: { direct?: boolean } = {}): Sequelize {
  const dialect = getDatabaseDialect();

  if (dialect === "postgres") {
    const { url, ...options } = postgresOptions(direct);
    return new Sequelize(url, { ...options, models: MODELS });
  }

  return new Sequelize({ ...mysqlOptions(), models: MODELS });
}

// Cache the instance (and the in-flight connection) across HMR reloads and
// serverless invocations so we never open duplicate pools.
const globalForDb = globalThis as unknown as {
  __empireDropTaxiSequelize?: Sequelize;
  __empireDropTaxiConnect?: Promise<Sequelize>;
};

export function getSequelize(): Sequelize {
  if (!globalForDb.__empireDropTaxiSequelize) {
    globalForDb.__empireDropTaxiSequelize = createSequelize();
  }
  return globalForDb.__empireDropTaxiSequelize;
}

/**
 * Verify the connection once per process. Never syncs in production; the
 * optional DB_SYNC is a local-development convenience only.
 */
export async function connectSequelize(): Promise<Sequelize> {
  if (!globalForDb.__empireDropTaxiConnect) {
    const sequelize = getSequelize();
    globalForDb.__empireDropTaxiConnect = (async () => {
      await sequelize.authenticate();
      if (!isProduction() && readingEnv("DB_SYNC") === "true") {
        await sequelize.sync({ alter: false });
      }
      return sequelize;
    })().catch((error) => {
      // Allow the next request to retry after a transient failure.
      globalForDb.__empireDropTaxiConnect = undefined;
      throw error;
    });
  }
  return globalForDb.__empireDropTaxiConnect;
}

export default getSequelize;
