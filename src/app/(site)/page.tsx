export const revalidate = 3600;
import Link from "next/link";
import { listarPublicados } from "@/lib/posts";
import { SITE, CATEGORIAS, nomeCategoria } from "@/lib/site";
import { Capa } from "@/components/Capa";
import { CartaoPost } from "@/components/CartaoPost";
import { Seta, Usuario } from "@/components/Icones";

export default async function Home() {
  const textos = await listarPublicados({ limite: 7 });
  const destaque = textos[0];
  return (
    <>
      <section className="hero largura">
        <div className="hero-texto">
          <span className="selo">✦ Pensamentos em público</span>
          <h1>{SITE.heroTitulo[0]}<br />{SITE.heroTitulo[1]}<br /><span>{SITE.heroDestaque}</span></h1>
          <p>{SITE.descricao}</p>
          <div className="acoes">
            <a className="botao primario" href="#recentes">Ler os textos <Seta /></a>
            <Link className="botao fantasma" href="/sobre"><span className="circulo-icone"><Usuario /></span> Quem escreve</Link>
          </div>
        </div>
        <div className="hero-capa">
          {destaque ? <Capa url={destaque.capaUrl} semente={destaque.slug} alt={destaque.titulo} prioridade className="hero-imagem" /> : <div className="hero-imagem orbes" aria-hidden="true" />}
          {destaque && <Link className="cartao-destaque" href={`/posts/${destaque.slug}`}>
            <span className="destaque-inicial">{SITE.inicial}</span>
            <span className="destaque-texto"><small>Destaque · {nomeCategoria(destaque.categoria)}</small><strong>{destaque.titulo}</strong></span>
            <span className="destaque-seta"><Seta /></span>
          </Link>}
        </div>
      </section>
      <section className="largura faixa-categorias" id="categorias" aria-label="Categorias">
        <div className="chips">
          <Link className="chip ativo" href="/">Tudo</Link>
          {CATEGORIAS.map((categoria) => <Link className="chip" href={`/categoria/${categoria.slug}`} key={categoria.slug}>{categoria.nome}</Link>)}
        </div>
      </section>
      <section className="largura recentes" id="recentes">
        <div className="secao-cabecalho"><h2>Textos recentes</h2><Link href="/busca">Ver todos <Seta /></Link></div>
        {textos.length ? <div className="grade-posts">{textos.map((post) => <CartaoPost key={post.id} post={post} />)}</div> :
          <div className="estado-vazio">Nenhum texto publicado ainda. Volte em breve.</div>}
      </section>
    </>
  );
}
