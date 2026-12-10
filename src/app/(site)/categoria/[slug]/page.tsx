import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIAS, nomeCategoria } from "@/lib/site";
import { listarPublicados } from "@/lib/posts";
import { CartaoPost } from "@/components/CartaoPost";

export function generateStaticParams() { return CATEGORIAS.map((categoria) => ({ slug: categoria.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const categoria = CATEGORIAS.find((item) => item.slug === slug);
  return categoria ? { title: categoria.nome } : {};
}

export default async function Categoria({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!CATEGORIAS.some((categoria) => categoria.slug === slug)) notFound();
  const textos = await listarPublicados({ limite: 50, categoria: slug });
  return (
    <section className="largura categoria-pagina">
      <h1>{nomeCategoria(slug)}</h1>
      <div className="faixa-categorias"><div className="chips"><Link className="chip" href="/">Tudo</Link>
        {CATEGORIAS.map((categoria) => <Link key={categoria.slug} className={`chip ${categoria.slug === slug ? "ativo" : ""}`} href={`/categoria/${categoria.slug}`} aria-current={categoria.slug === slug ? "page" : undefined}>{categoria.nome}</Link>)}
      </div></div>
      {textos.length ? <div className="grade-posts">{textos.map((post) => <CartaoPost key={post.id} post={post} />)}</div> :
        <div className="estado-vazio">Ainda não há textos publicados nesta categoria.</div>}
    </section>
  );
}
