import { existsSync } from "node:fs";

// Scripts run outside Next.js, so load the same local env file the app uses.
// Node >= 20.12 provides process.loadEnvFile, which avoids an extra dependency.
for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) process.loadEnvFile(file);
}
