import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { sessaoValida } from "@/lib/auth";

const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
const CAMINHO_PERMITIDO = /^capas\/[0-9a-f-]{36}\.(jpg|png|webp)$/i;

export async function POST(request: Request): Promise<Response> {
  let body: HandleUploadBody;
  try {
    body = await request.json() as HandleUploadBody;
  } catch {
    return Response.json({ error: "Solicitação de upload inválida." }, { status: 400 });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json({ error: "O armazenamento de imagens não está configurado." }, { status: 503 });
  }

  try {
    const resultado = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const origem = request.headers.get("origin");
        const host = request.headers.get("host");
        let mesmaOrigem = false;
        try {
          mesmaOrigem = Boolean(origem && host && new URL(origem).host.toLowerCase() === host.toLowerCase());
        } catch {}
        if (!mesmaOrigem) throw new Error("Origem inválida.");
        if (!(await sessaoValida())) throw new Error("Sessão administrativa inválida.");
        if (!CAMINHO_PERMITIDO.test(pathname)) throw new Error("Nome de arquivo inválido.");

        return {
          allowedContentTypes: TIPOS_PERMITIDOS,
          maximumSizeInBytes: 5 * 1024 * 1024,
          validUntil: Date.now() + 5 * 60 * 1000,
          addRandomSuffix: true,
        };
      },
    });

    return Response.json(resultado);
  } catch (erro) {
    const mensagem = erro instanceof Error ? erro.message : "Não foi possível autorizar o upload.";
    const status = mensagem === "Origem inválida." ? 403 :
      mensagem === "Sessão administrativa inválida." ? 401 : 400;
    return Response.json({ error: mensagem }, { status });
  }
}
