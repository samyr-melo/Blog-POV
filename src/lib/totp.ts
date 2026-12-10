import { createHmac, timingSafeEqual } from "node:crypto";
import { db } from "@/db";
import { totpUsado } from "@/db/schema";

function base32Decode(segredo: string): Buffer {
  const alfabeto = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let acumulado = 0;
  let bits = 0;
  const bytes: number[] = [];
  for (const caractere of segredo.replace(/=+$/, "").toUpperCase()) {
    const valor = alfabeto.indexOf(caractere);
    if (valor < 0) continue;
    acumulado = (acumulado << 5) | valor;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((acumulado >>> bits) & 0xff);
    }
  }
  return Buffer.from(bytes);
}

function codigoTotp(segredo: Buffer, passo: number): string {
  const buffer = Buffer.alloc(8);
  buffer.writeUInt32BE(Math.floor(passo / 0x100000000), 0);
  buffer.writeUInt32BE(passo >>> 0, 4);
  const hmac = createHmac("sha1", segredo).update(buffer).digest();
  const deslocamento = hmac[hmac.length - 1] & 0xf;
  const valor = (hmac.readUInt32BE(deslocamento) & 0x7fffffff) % 1000000;
  return valor.toString().padStart(6, "0");
}

export function verificarTotp(segredoBase32: string, codigo: string, agora = Date.now()): number | null {
  if (!/^\d{6}$/.test(codigo)) return null;
  try {
    const segredo = base32Decode(segredoBase32);
    const atual = Math.floor(agora / 1000 / 30);
    for (const passo of [atual - 1, atual, atual + 1]) {
      const esperado = Buffer.from(codigoTotp(segredo, passo));
      const recebido = Buffer.from(codigo);
      if (timingSafeEqual(esperado, recebido)) return passo;
    }
  } catch {}
  return null;
}

export async function consumirPasso(passo: number): Promise<boolean> {
  const atual = await db.query.totpUsado.findFirst({ where: (t, { eq }) => eq(t.id, "admin") });
  if (atual && Number(atual.passo) >= passo) return false;
  await db.insert(totpUsado).values({ id: "admin", passo: String(passo) })
    .onConflictDoUpdate({ target: totpUsado.id, set: { passo: String(passo) } });
  return true;
}
