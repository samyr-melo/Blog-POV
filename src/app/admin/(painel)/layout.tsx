import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { sair } from "@/app/admin/actions";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: { default: "Painel", template: "%s — Painel" }, robots: { index: false, follow: false } };

export default async function LayoutPainel({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireAdmin();
  return (
    <div className="painel">
      <header className="painel-cabecalho"><div className="largura-painel painel-cabecalho-interno"><Logo claro />
        <nav aria-label="Navegação do painel"><Link href="/admin">Textos</Link><Link href="/admin/novo">Novo texto</Link><a href="/" target="_blank" rel="noreferrer">Ver site ↗</a></nav>
        <form action={sair}><button className="botao fantasma pequeno" type="submit">Sair</button></form>
      </div></header>
      <main className="largura-painel painel-conteudo">{children}</main>
    </div>
  );
}
