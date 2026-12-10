import { index, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  titulo: varchar("titulo", { length: 200 }).notNull(),
  resumo: varchar("resumo", { length: 400 }).notNull(),
  conteudo: text("conteudo").notNull(),
  categoria: varchar("categoria", { length: 40 }).notNull(),
  capaUrl: text("capa_url"),
  status: varchar("status", { length: 20, enum: ["rascunho", "publicado"] }).notNull().default("rascunho"),
  publicadoEm: timestamp("publicado_em", { withTimezone: true }),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("posts_status_publicado_idx").on(t.status, t.publicadoEm),
  index("posts_categoria_idx").on(t.categoria),
]);

export const sessoes = pgTable("sessoes", {
  id: varchar("id", { length: 64 }).primaryKey(),
  expiraEm: timestamp("expira_em", { withTimezone: true }).notNull(),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});

export const tentativasLogin = pgTable("tentativas_login", {
  id: serial("id").primaryKey(),
  chave: varchar("chave", { length: 100 }).notNull(),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("tentativas_chave_data_idx").on(t.chave, t.criadoEm)]);

export const totpUsado = pgTable("totp_usado", {
  id: varchar("id", { length: 20 }).primaryKey(),
  passo: varchar("passo", { length: 20 }).notNull(),
});

export type Post = typeof posts.$inferSelect;
