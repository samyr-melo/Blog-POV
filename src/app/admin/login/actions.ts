"use server";
import { redirect } from "next/navigation";
import { verificarSenha } from "@/lib/senha";
import { verificarTotp, consumirPasso } from "@/lib/totp";
import { obterIp, estaBloqueado, registrarFalha } from "@/lib/limite-tentativas";
import { criarSessao } from "@/lib/auth";

export async function entrar(_estadoAnterior: { erro?: string }, formData: FormData): Promise<{ erro?: string }> {
  if (!process.env.ADMIN_PASSWORD_HASH || !process.env.ADMIN_TOTP_SECRET) {
    return { erro: "Configure o administrador executando npm run admin:criar." };
  }
  const ip = await obterIp();
  if (await estaBloqueado(ip)) return { erro: "Muitas tentativas. Aguarde 15 minutos e tente de novo." };
  const senha = String(formData.get("senha") ?? "").slice(0, 256);
  const codigo = String(formData.get("codigo") ?? "").replace(/\s/g, "").slice(0, 6);
  const senhaOk = await verificarSenha(senha, process.env.ADMIN_PASSWORD_HASH);
  const passo = verificarTotp(process.env.ADMIN_TOTP_SECRET, codigo);
  if (!senhaOk || passo === null || !(await consumirPasso(passo))) {
    await registrarFalha(ip);
    await new Promise((resolver) => setTimeout(resolver, 500 + Math.random() * 500));
    return { erro: "Senha ou código inválidos." };
  }
  await criarSessao();
  redirect("/admin");
}
