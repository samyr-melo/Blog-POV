import { scrypt as derivarScrypt, timingSafeEqual } from "node:crypto";

const scryptAsync = (
  senha: string,
  salt: Buffer,
  keylen: number,
  opcoes: Parameters<typeof derivarScrypt>[3],
): Promise<Buffer> => new Promise((resolve, reject) => {
  derivarScrypt(senha, salt, keylen, opcoes, (erro, chave) => erro ? reject(erro) : resolve(chave));
});

export async function verificarSenha(senha: string, armazenado: string): Promise<boolean> {
  try {
    const partes = armazenado.split(".");
    if (partes.length !== 6 || partes[0] !== "scrypt") return false;
    const [, nTexto, rTexto, pTexto, saltTexto, hashTexto] = partes;
    const N = Number(nTexto);
    const r = Number(rTexto);
    const p = Number(pTexto);
    if (!Number.isInteger(N) || N < 2 || !Number.isInteger(r) || r < 1 || !Number.isInteger(p) || p < 1) return false;
    const salt = Buffer.from(saltTexto, "base64url");
    const hash = Buffer.from(hashTexto, "base64url");
    if (salt.length < 16 || hash.length < 32) return false;
    const derivado = await scryptAsync(senha, salt, hash.length, { N, r, p, maxmem: 128 * N * r * 2 });
    return derivado.length === hash.length && timingSafeEqual(derivado, hash);
  } catch {
    return false;
  }
}
