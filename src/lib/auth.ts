import "server-only";
import { cache } from "react";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq, lt } from "drizzle-orm";
import { db } from "@/db";
import { sessoes } from "@/db/schema";

const producao = process.env.NODE_ENV === "production";
const nomeCookie = producao ? "__Host-sessao_admin" : "sessao_admin";

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function criarSessao(): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expira = new Date(Date.now() + 12 * 60 * 60 * 1000);
  await db.delete(sessoes).where(lt(sessoes.expiraEm, new Date()));
  await db.insert(sessoes).values({ id: hashToken(token), expiraEm: expira });
  const cookieStore = await cookies();
  cookieStore.set(nomeCookie, token, {
    httpOnly: true, secure: producao, sameSite: "strict", path: "/", expires: expira,
  });
}

export const sessaoValida = cache(async (): Promise<boolean> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(nomeCookie)?.value;
  if (!token || token.length > 100) return false;
  const sessao = await db.query.sessoes.findFirst({
    where: (t, { and, eq, gt }) => and(eq(t.id, hashToken(token)), gt(t.expiraEm, new Date())),
  });
  return Boolean(sessao);
});

export async function requireAdmin(): Promise<void> {
  if (!(await sessaoValida())) redirect("/admin/login");
}

export async function encerrarSessao(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(nomeCookie)?.value;
  if (token) await db.delete(sessoes).where(eq(sessoes.id, hashToken(token)));
  cookieStore.set(nomeCookie, "", {
    httpOnly: true, secure: producao, sameSite: "strict", path: "/", expires: new Date(0),
  });
}
