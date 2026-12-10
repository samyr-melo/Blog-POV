import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buscarPorId } from "@/lib/posts";
import { FormularioPost } from "../FormularioPost";
import { BotaoExcluir } from "../BotaoExcluir";

export const metadata: Metadata = { title: "Editar texto" };

export default async function EditarPost({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ salvo?: string }> }) {
  const { id: idTexto } = await params;
  const { salvo } = await searchParams;
  if (!/^[1-9]\d*$/.test(idTexto)) notFound();
  const post = await buscarPorId(Number(idTexto));
  if (!post) notFound();
  return <>
    {salvo === "1" && <div className="alerta sucesso" role="status">{post.status === "publicado" ? "Salvo com sucesso e publicado." : "Salvo com sucesso como rascunho."}</div>}
    <div className="painel-titulo"><div><span className="painel-eyebrow">Editar</span><h1>{post.titulo}</h1></div><BotaoExcluir id={post.id} /></div>
    <FormularioPost post={{ ...post, capaUrl: post.capaUrl }} />
  </>;
}
