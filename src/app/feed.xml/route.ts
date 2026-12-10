import { listarPublicados } from "@/lib/posts";
import { SITE } from "@/lib/site";

function escapar(valor: string): string {
  return valor.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

export async function GET() {
  const textos = await listarPublicados({ limite: 30 });
  const itens = textos.map((post) => `  <item>
    <title>${escapar(post.titulo)}</title>
    <link>${SITE.url}/posts/${encodeURIComponent(post.slug)}</link>
    <guid isPermaLink="true">${SITE.url}/posts/${encodeURIComponent(post.slug)}</guid>
    <description>${escapar(post.resumo)}</description>
    ${post.publicadoEm ? `<pubDate>${post.publicadoEm.toUTCString()}</pubDate>` : ""}
  </item>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapar(SITE.nome)}</title>
    <link>${SITE.url}</link>
    <description>${escapar(SITE.descricao)}</description>
${itens}
  </channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
