import "server-only";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { requireAdmin } from "./auth";

export async function listarPublicados({ limite = 50, categoria }: { limite?: number; categoria?: string } = {}) {
  try {
    return await db.select().from(posts)
      .where(and(eq(posts.status, "publicado"), categoria ? eq(posts.categoria, categoria) : undefined))
      .orderBy(desc(posts.publicadoEm)).limit(limite);
  } catch {
    return [];
  }
}

export async function buscarPublicadoPorSlug(slug: string) {
  try {
    return await db.query.posts.findFirst({
      where: (t, { and, eq }) => and(eq(t.slug, slug), eq(t.status, "publicado")),
    });
  } catch {
    return undefined;
  }
}

export async function pesquisarPublicados(termo: string) {
  const texto = termo.replace(/[\\%_]/g, (caractere) => `\\${caractere}`);
  const padrao = `%${texto}%`;
  try {
    return await db.select().from(posts).where(and(
      eq(posts.status, "publicado"),
      or(ilike(posts.titulo, padrao), ilike(posts.resumo, padrao), ilike(posts.conteudo, padrao)),
    )).orderBy(desc(posts.publicadoEm)).limit(30);
  } catch {
    return [];
  }
}

export async function listarTodos() {
  await requireAdmin();
  return db.select({
    id: posts.id, titulo: posts.titulo, slug: posts.slug, status: posts.status,
    categoria: posts.categoria, publicadoEm: posts.publicadoEm, atualizadoEm: posts.atualizadoEm,
  }).from(posts).orderBy(desc(posts.atualizadoEm));
}

export async function buscarPorId(id: number) {
  await requireAdmin();
  return db.query.posts.findFirst({ where: (t, { eq }) => eq(t.id, id) });
}
