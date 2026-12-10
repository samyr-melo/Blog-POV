import type { MetadataRoute } from "next";
import { CATEGORIAS, SITE } from "@/lib/site";
import { listarPublicados } from "@/lib/posts";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const textos = await listarPublicados();
  return [
    { url: SITE.url, lastModified: new Date() },
    { url: `${SITE.url}/sobre`, lastModified: new Date() },
    ...CATEGORIAS.map((categoria) => ({ url: `${SITE.url}/categoria/${categoria.slug}` })),
    ...textos.map((post) => ({ url: `${SITE.url}/posts/${post.slug}`, lastModified: post.atualizadoEm })),
  ];
}
