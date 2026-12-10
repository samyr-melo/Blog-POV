import type { Metadata } from "next";
import { FormularioPost } from "../FormularioPost";
export const metadata: Metadata = { title: "Novo texto" };
export default function NovoPost() { return <><div className="painel-titulo"><div><span className="painel-eyebrow">Criar</span><h1>Novo texto</h1></div></div><FormularioPost /></>; }
