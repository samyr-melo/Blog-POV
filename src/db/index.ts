import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL não está definida.");

declare global {
  var _blogPostgres: ReturnType<typeof postgres> | undefined;
}

const producao = process.env.NODE_ENV === "production";
const client = producao
  ? postgres(url, { max: 5, prepare: false })
  : (globalThis._blogPostgres ??= postgres(url, { max: 2, prepare: false }));

export const db = drizzle(client, { schema });
