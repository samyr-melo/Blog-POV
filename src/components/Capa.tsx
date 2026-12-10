import { gradienteDe } from "@/lib/formato";

export function Capa({ url, semente, alt = "", className = "", prioridade = false }: {
  url?: string | null; semente: string; alt?: string; className?: string; prioridade?: boolean;
}) {
  if (!url) return <div className={`capa capa-arte ${className}`} style={{ background: gradienteDe(semente) }} aria-hidden="true" />;
  return <img className={`capa ${className}`} src={url} alt={alt} loading={prioridade ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer" />;
}
