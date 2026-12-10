import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { sessaoValida } from "@/lib/auth";
import { FormularioLogin } from "./FormularioLogin";

export const metadata: Metadata = { title: "Entrar", robots: { index: false, follow: false } };

export default async function Login() {
  if (await sessaoValida()) redirect("/admin");
  return <main className="login-pagina"><section className="painel-cartao login-cartao"><span className="login-marca">P</span><h1>Área do autor</h1><FormularioLogin /></section></main>;
}
