import crypto from "node:crypto";
import readline from "node:readline";

const N = 32768, r = 8, p = 1, keylen = 64;

function perguntar(mensagem) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl._writeToOutput = function (texto) {
      if (texto.startsWith(mensagem)) process.stdout.write(texto);
      else if (texto.includes("\n")) process.stdout.write("\n");
      else process.stdout.write("*");
    };
    rl.question(mensagem, (resposta) => {
      rl.close();
      resolve(resposta);
    });
  });
}

function base32(buffer) {
  const alfabeto = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0, valor = 0, saida = "";
  for (const byte of buffer) {
    valor = (valor << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      saida += alfabeto[(valor >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) saida += alfabeto[(valor << (5 - bits)) & 31];
  return saida;
}

const senha = await perguntar("Nova senha (mínimo 14 caracteres): ");
const confirmacao = await perguntar("Repita a senha: ");
if (senha.length < 14) {
  console.error("Erro: a senha deve ter pelo menos 14 caracteres.");
  process.exit(1);
}
if (senha !== confirmacao) {
  console.error("Erro: as senhas não coincidem.");
  process.exit(1);
}
const salt = crypto.randomBytes(16);
const hash = crypto.scryptSync(senha, salt, keylen, { N, r, p, maxmem: 128 * N * r * 2 });
const segredo = base32(crypto.randomBytes(20));
console.log(`\nADMIN_PASSWORD_HASH=scrypt.${N}.${r}.${p}.${salt.toString("base64url")}.${hash.toString("base64url")}`);
console.log(`ADMIN_TOTP_SECRET=${segredo}`);
console.log("\nURI do app autenticador:");
console.log(`otpauth://totp/Blog%20Admin:admin?secret=${segredo}&issuer=Blog%20Admin&algorithm=SHA1&digits=6&period=30`);
console.log("\nCadastre essa URI ou o segredo em seu app autenticador.");
