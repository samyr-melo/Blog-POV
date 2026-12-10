import type { Metadata } from "next";
import Link from "next/link";
import { listarTodos } from "@/lib/posts";
import { formatarData } from "@/lib/formato";
import { nomeCategoria } from "@/lib/site";

export const metadata: Metadata = { title: "Textos" };

export default async function Painel() {
  await listarTodos();
  const textos = await listarTodos();
  return (
    <>
      <div className="painel-titulo"><div><span className="painel-eyebrow">Painel do autor</span><h1>Textos</h1></div><Link className="botao primario" href="/admin/novo">+ Novo texto</Link></div>
      <div className="painel-cartao tabela-wrap">
        <table><thead><tr><th>Título</th><th>Categoria</th><th>Status</th><th>Atualizado</th><th>Ações</th></tr></thead>
          <tbody>{textos.map((post) => <tr key={post.id}><td><Link href={`/admin/${post.id}`}>{post.titulo}</Link></td><td>{nomeCategoria(post.categoria)}</td><td><span className={`status ${post.status}`}>{post.status === "publicado" ? "Publicado" : "Rascunho"}</span></td><td>{formatarData(post.atualizadoEm)}</td><td className="tabela-acoes">{post.status === "publicado" && <a href={`/posts/${post.slug}`} target="_blank" rel="noreferrer">Ver ↗</a>}<Link href={`/admin/${post.id}`}>Editar</Link></td></tr>)}</tbody>
        </table>
        {!textos.length && <div className="estado-vazio">Nenhum texto criado.</div>}
      </div>
    </>
  );
}
