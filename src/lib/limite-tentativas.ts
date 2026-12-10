import "server-only";
import { headers } from "next/headers";
import { and, count, gte, lt, eq } from "drizzle-orm";
import { db } from "@/db";
import { tentativasLogin } from "@/db/schema";

export async function obterIp(): Promise<string> {
  const h = await headers();
  const encaminhado = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = encaminhado || h.get("x-real-ip")?.trim() || "desconhecido";
  return ip.slice(0, 64);
}

export async function estaBloqueado(ip: string): Promise<boolean> {
  const inicio = new Date(Date.now() - 15 * 60 * 1000);
  const [falhasIp, falhasGlobais] = await Promise.all([
    db.select({ total: count() }).from(tentativasLogin).where(and(eq(tentativasLogin.chave, `ip:${ip}`), gte(tentativasLogin.criadoEm, inicio))),
    db.select({ total: count() }).from(tentativasLogin).where(and(eq(tentativasLogin.chave, "global"), gte(tentativasLogin.criadoEm, inicio))),
  ]);
  return Number(falhasIp[0]?.total ?? 0) >= 5 || Number(falhasGlobais[0]?.total ?? 0) >= 30;
}

export async function registrarFalha(ip: string): Promise<void> {
  await db.insert(tentativasLogin).values([{ chave: `ip:${ip}` }, { chave: "global" }]);
  await db.delete(tentativasLogin).where(lt(tentativasLogin.criadoEm, new Date(Date.now() - 24 * 60 * 60 * 1000)));
}
