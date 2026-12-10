import Link from "next/link";

export default function NaoEncontrado() {
  return <main className="pagina-erro"><h1>404</h1><p>Esta página não foi encontrada.</p><Link className="botao primario" href="/">Voltar ao início</Link></main>;
}
