"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { gerarSlug } from "@/lib/formato";
import { esquemaPost, errosPorCampo, type EstadoFormulario } from "@/lib/validacao";

export async function salvarPost(_estadoAnterior: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  await requireAdmin();
  const bruto: Record<string, string> = {};
  for (const campo of ["id", "titulo", "slug", "resumo", "conteudo", "categoria", "capaUrl", "status"]) {
    const valor = formData.get(campo);
    bruto[campo] = typeof valor === "string" ? valor : "";
  }
  const analisado = esquemaPost.safeParse({
    id: bruto.id || undefined, titulo: bruto.titulo, slug: bruto.slug, resumo: bruto.resumo,
    conteudo: bruto.conteudo, categoria: bruto.categoria, capaUrl: bruto.capaUrl, status: bruto.status,
  });
  if (!analisado.success) return {
    erros: errosPorCampo(analisado.error),
    valores: bruto,
    mensagem: "Revise os campos destacados.",
  };
  const dados = analisado.data;
  const slug = dados.slug || gerarSlug(dados.titulo);
  let id = dados.id;
  let publicadoEm: Date | null = null;
  let slugAnterior: string | null = null;
  try {
    if (id) {
      const anterior = await db.query.posts.findFirst({ where: (t, { eq }) => eq(t.id, id!) });
      if (!anterior) return { mensagem: "Post não encontrado." };
      publicadoEm = anterior.publicadoEm;
      slugAnterior = anterior.slug;
      if (dados.status === "publicado" && !publicadoEm) publicadoEm = new Date();
      await db.update(posts).set({
        slug, titulo: dados.titulo, resumo: dados.resumo, conteudo: dados.conteudo,
        categoria: dados.categoria, capaUrl: dados.capaUrl || null, status: dados.status,
        publicadoEm, atualizadoEm: new Date(),
      }).where(eq(posts.id, id));
    } else {
      publicadoEm = dados.status === "publicado" ? new Date() : null;
      const inserido = await db.insert(posts).values({
        slug, titulo: dados.titulo, resumo: dados.resumo, conteudo: dados.conteudo,
        categoria: dados.categoria, capaUrl: dados.capaUrl || null, status: dados.status,
        publicadoEm, atualizadoEm: new Date(),
      }).returning({ id: posts.id });
      id = inserido[0].id;
    }
  } catch (erro) {
    const codigo = (erro as { code?: string }).code ?? (erro as { cause?: { code?: string } }).cause?.code;
    if (codigo === "23505") return {
      erros: { slug: "Já existe um post com esse slug." }, valores: bruto,
    };
    throw erro;
  }
  revalidatePath("/");
  revalidatePath(`/categoria/${dados.categoria}`, "page");
  revalidatePath("/feed.xml");
  revalidatePath(`/posts/${slug}`);
  if (slugAnterior && slugAnterior !== slug) revalidatePath(`/posts/${slugAnterior}`);
  revalidatePath("/admin");
  redirect(`/admin/${id}?salvo=1`);
}

export async function excluirPost(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) throw new Error("ID inválido.");
  const removido = await db.delete(posts).where(eq(posts.id, id)).returning({ slug: posts.slug });
  if (removido[0]) {
    revalidatePath("/");
    revalidatePath(`/posts/${removido[0].slug}`);
    revalidatePath("/feed.xml");
  }
  revalidatePath("/admin");
  redirect("/admin");
}

export async function sair(): Promise<void> {
  const { encerrarSessao } = await import("@/lib/auth");
  await encerrarSessao();
  redirect("/admin/login");
}
