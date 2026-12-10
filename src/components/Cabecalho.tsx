import Link from "next/link";
import { Logo } from "./Logo";
import { Busca, Rss } from "./Icones";

export function Cabecalho() {
  return (
    <header className="cabecalho">
      <div className="cabecalho-interior">
        <Logo />
        <nav className="nav-publica" aria-label="Navegação principal">
          <Link href="/">Início</Link>
          <Link href="/#categorias">Categorias</Link>
          <Link href="/sobre">Sobre</Link>
          <Link href="/busca">Arquivo</Link>
        </nav>
        <div className="cabecalho-acoes">
          <form className="busca-compacta" action="/busca" role="search">
            <label className="sr-only" htmlFor="busca-cabecalho">Buscar textos</label>
            <Busca />
            <input id="busca-cabecalho" name="q" type="search" placeholder="Buscar…" />
          </form>
          <a className="botao primario pequeno" href="/feed.xml"><Rss /> Assinar</a>
        </div>
      </div>
    </header>
  );
}
