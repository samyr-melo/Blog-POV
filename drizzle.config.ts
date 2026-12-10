import { defineConfig } from "drizzle-kit";

for (const arquivo of [".env.local", ".env"]) {
  try { process.loadEnvFile(arquivo); } catch {}
}

export default defineConfig({
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  strict: true,
});
