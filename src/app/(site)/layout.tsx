import Link from "next/link";
import { Cabecalho } from "@/components/Cabecalho";
import { Rodape } from "@/components/Rodape";

export default function LayoutSite({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>
    <Link className="pular-conteudo" href="#conteudo">Pular para o conteúdo</Link>
    <Cabecalho />
    <main id="conteudo">{children}</main>
    <Rodape />
  </>;
}
