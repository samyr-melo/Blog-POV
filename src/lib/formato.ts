import { SITE } from "./site";

export function formatarData(data: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric", month: "short", year: "numeric", timeZone: SITE.fusoHorario,
  }).format(data);
}

export function tempoLeitura(markdown: string): string {
  const palavras = markdown.trim().match(/\S+/g)?.length ?? 0;
  const minutos = Math.max(1, Math.ceil(palavras / 200));
  return `${minutos} min de leitura`;
}

export function gerarSlug(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 120).replace(/-$/g, "");
}

export function gradienteDe(semente: string): string {
  let hash = 0;
  for (let i = 0; i < semente.length; i++) hash = ((hash << 5) - hash + semente.charCodeAt(i)) | 0;
  const matiz = 220 + (Math.abs(hash) % 111);
  return `radial-gradient(circle at 70% 20%, hsl(${matiz} 85% 68% / .95), transparent 28%), radial-gradient(circle at 25% 75%, hsl(${(matiz + 60) % 360} 90% 62% / .85), transparent 32%), linear-gradient(135deg, hsl(${matiz} 45% 16%), hsl(230 55% 8%) 70%)`;
}
