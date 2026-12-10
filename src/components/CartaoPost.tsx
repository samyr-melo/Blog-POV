import Link from "next/link";
import type { Post } from "@/db/schema";
import { formatarData } from "@/lib/formato";
import { nomeCategoria } from "@/lib/site";
import { Capa } from "./Capa";

export function CartaoPost({ post }: { post: Post }) {
  return (
    <article className="cartao-post">
      <Link className="cartao-post-link" href={`/posts/${post.slug}`} aria-label={post.titulo}>
        <Capa url={post.capaUrl} semente={post.slug} className="cartao-capa" />
        <div className="cartao-corpo">
          <div className="cartao-meta"><span className="etiqueta">{nomeCategoria(post.categoria)}</span><time>{post.publicadoEm ? formatarData(post.publicadoEm) : ""}</time></div>
          <h3>{post.titulo}</h3>
          <p>{post.resumo}</p>
        </div>
      </Link>
    </article>
  );
}
