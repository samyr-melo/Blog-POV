import type { Metadata } from "next";
import { listarPublicados, pesquisarPublicados } from "@/lib/posts";
import { CartaoPost } from "@/components/CartaoPost";
import { Busca } from "@/components/Icones";

export const metadata: Metadata = { title: "Buscar textos", robots: { index: true, follow: true } };

export default async function BuscaPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const termo = (q ?? "").slice(0, 100).trim();
  const textos = termo.length >= 2 ? await pesquisarPublicados(termo) : await listarPublicados();
  return (
    <section className="largura busca-pagina">
      <h1>{termo.length >= 2 ? `Resultados para “${termo}”` : "Todos os textos"}</h1>
      <form className="busca-grande" action="/busca" role="search">
        <label className="sr-only" htmlFor="q">Buscar</label>
        <Busca />
        <input id="q" name="q" type="search" defaultValue={termo} placeholder="Buscar por título ou assunto…" />
        <button className="botao primario pequeno" type="submit">Buscar</button>
      </form>
      {textos.length ? <div className="grade-posts">{textos.map((post) => <CartaoPost key={post.id} post={post} />)}</div> :
        <div className="estado-vazio">Nenhum texto encontrado.</div>}
    </section>
  );
}
