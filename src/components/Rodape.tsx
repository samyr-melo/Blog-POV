import { Logo } from "./Logo";
import { Rss } from "./Icones";
import { SITE } from "@/lib/site";

export function Rodape() {
  return (
    <footer className="rodape">
      <div className="rodape-grade">
        <div><Logo /><p>{SITE.slogan}</p></div>
        <div className="rodape-redes" aria-label="Redes sociais">
          {SITE.redes.map((rede) => <a key={rede.nome} href={rede.url} target="_blank" rel="noopener noreferrer me">{rede.nome}</a>)}
        </div>
        <div className="rodape-rss">
          <h3>Acompanhe os novos textos</h3>
          <p>Sem cadastro e sem e-mail: assine pelo RSS no seu leitor favorito.</p>
          <a className="botao primario pequeno" href="/feed.xml"><Rss /> Feed RSS</a>
        </div>
      </div>
      <div className="rodape-final">© {new Date().getFullYear()} {SITE.autor}. As opiniões aqui são pessoais.</div>
    </footer>
  );
}
