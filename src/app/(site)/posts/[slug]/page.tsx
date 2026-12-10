export const revalidate = 3600;
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buscarPublicadoPorSlug, listarPublicados } from "@/lib/posts";
import { formatarData, tempoLeitura } from "@/lib/formato";
import { nomeCategoria, SITE } from "@/lib/site";
import { Capa } from "@/components/Capa";
import { Markdown } from "@/components/Markdown";

export function generateStaticParams() { return []; }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await buscarPublicadoPorSlug(slug);
  if (!post) return {};
  return {
    title: post.titulo,
    description: post.resumo,
    alternates: { canonical: `/posts/${post.slug}` },
    openGraph: { title: post.titulo, description: post.resumo, type: "article", url: `/posts/${post.slug}` },
  };
}

export default async function PaginaPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) notFound();
  const post = await buscarPublicadoPorSlug(slug);
  if (!post) notFound();
  return (
    <article className="artigo largura">
      <div className="artigo-meta">
        <Link href={`/categoria/${post.categoria}`}>{nomeCategoria(post.categoria)}</Link>
        <time>{post.publicadoEm ? formatarData(post.publicadoEm) : ""}</time>
        <span>{tempoLeitura(post.conteudo)}</span>
      </div>
      <h1>{post.titulo}</h1>
      <p className="artigo-resumo">{post.resumo}</p>
      <Capa url={post.capaUrl} semente={post.slug} alt={post.titulo} prioridade className="artigo-capa" />
      <Markdown conteudo={post.conteudo} />
      <footer className="artigo-rodape">
        <p>Escrito por {SITE.autor}. Este texto expressa uma reflexão pessoal.</p>
        <Link className="botao fantasma" href="/">← Voltar ao início</Link>
      </footer>
    </article>
  );
}
