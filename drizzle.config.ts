import { defineConfig } from "drizzle-kit";

for (const arquivo of [".env.local", ".env"]) {
  try { process.loadEnvFile(arquivo); } catch {}
}

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) throw new Error("Defina DATABASE_URL (veja .env.example).");

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url },
  strict: true,
});