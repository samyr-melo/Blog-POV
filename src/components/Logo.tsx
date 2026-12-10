import Link from "next/link";
import { SITE } from "@/lib/site";

export function Logo({ claro = false }: { claro?: boolean }) {
  return <Link className={`logo ${claro ? "logo-claro" : ""}`} href="/" aria-label={`${SITE.nome} — início`}><span className="logo-inicial">{SITE.inicial}</span><span>{SITE.nome}</span></Link>;
}
