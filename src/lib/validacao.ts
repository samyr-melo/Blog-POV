import { z, type ZodError } from "zod";
import { SLUGS_CATEGORIAS } from "./site";

export const esquemaPost = z.object({
  id: z.coerce.number().int().positive().optional(),
  titulo: z.string().trim().min(3, "O título deve ter pelo menos 3 caracteres.").max(200, "O título deve ter no máximo 200 caracteres."),
  slug: z.string().trim().max(120, "O slug deve ter no máximo 120 caracteres.")
    .regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, "Use letras minúsculas, números e hífens."),
  resumo: z.string().trim().min(10, "O resumo deve ter pelo menos 10 caracteres.").max(400, "O resumo deve ter no máximo 400 caracteres."),
  conteudo: z.string().trim().min(1, "Escreva o conteúdo do texto.").max(100000, "O conteúdo excede o limite de 100.000 caracteres."),
  categoria: z.enum(SLUGS_CATEGORIAS),
  capaUrl: z.string().trim().max(500, "A URL deve ter no máximo 500 caracteres.")
    .refine((valor) => {
      if (!valor) return true;
      try { return new URL(valor).protocol === "https:"; } catch { return false; }
    }, "Informe uma URL HTTPS válida."),
  status: z.enum(["rascunho", "publicado"]),
});

export type CampoPost = keyof z.infer<typeof esquemaPost>;
export type EstadoFormulario = {
  ok?: boolean;
  mensagem?: string;
  erros?: Partial<Record<CampoPost, string>>;
  valores?: Partial<Record<CampoPost, string>>;
};

export function errosPorCampo(error: ZodError): Partial<Record<CampoPost, string>> {
  const resultado: Partial<Record<CampoPost, string>> = {};
  for (const issue of error.issues) {
    const campo = issue.path[0];
    if (typeof campo === "string" && !(campo in resultado)) {
      resultado[campo as CampoPost] = issue.message;
    }
  }
  return resultado;
}
