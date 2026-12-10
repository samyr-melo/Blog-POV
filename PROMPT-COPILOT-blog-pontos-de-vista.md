# Especificação para IA: Blog pessoal "Pontos de Vista" (Next.js + Postgres)

> **Como usar:** cole este arquivo inteiro no Copilot (modo Agent / Chat com o workspace aberto) e peça:
> *"Implemente este projeto do zero seguindo a especificação à risca, fase por fase. Ao final de cada fase, rode o typecheck e corrija os erros antes de seguir."*

---

## 0. Instruções para a IA

- Siga esta especificação **exatamente**. Quando algo não estiver especificado, escolha a opção **mais simples e mais segura**.
- **Não** adicione bibliotecas além das listadas na seção 2 sem justificar.
- **Não** use Tailwind, UI kits, NextAuth/Auth.js, Prisma, bcrypt nativo, nem bibliotecas de TOTP. Tudo o que é de segurança usa `node:crypto`.
- Código em **TypeScript estrito**. Nomes de arquivos, variáveis, textos de interface e comentários em **português do Brasil**.
- Trabalhe **por fases** (seção 13). Ao fim de cada fase, rode `npm run typecheck` e corrija os erros.
- Nunca coloque segredos no código. Tudo sensível vem de variáveis de ambiente.
- Toda função exportada de um arquivo `"use server"` é um **endpoint público**: cada uma deve começar com `await requireAdmin()` (exceto `entrar` e `sair`).

---

## 1. Visão geral

Blog pessoal para publicar **opiniões e pontos de vista**. Tem dois núcleos:

| Núcleo | Quem | Pode | Rotas |
|---|---|---|---|
| **Público** | Qualquer visitante | Só ler | `/`, `/posts/[slug]`, `/categoria/[slug]`, `/busca`, `/sobre`, `/feed.xml`, `/sitemap.xml`, `/robots.txt` |
| **Admin** | Um único autor | Criar, editar, publicar, despublicar e excluir textos | `/admin/login`, `/admin`, `/admin/novo`, `/admin/[id]` |

Requisitos de produto:
- Não há cadastro de usuários, comentários nem newsletter por e-mail. O blog **não coleta dados pessoais de visitantes**. Quem quiser acompanhar usa o **RSS**.
- Só existe **um admin**, definido por variáveis de ambiente (hash da senha + segredo TOTP).
- O login exige **senha + código de 6 dígitos de app autenticador (TOTP)**.
- Os textos são escritos em **Markdown**, com pré-visualização no painel.
- Cada texto é **rascunho** ou **publicado**. Rascunhos nunca aparecem no site público, no RSS, no sitemap nem na busca.

---

## 2. Stack e dependências (versões mínimas)

```json
{
  "type": "module",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "typecheck": "tsc --noEmit",
    "db:push": "drizzle-kit push",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "admin:criar": "node scripts/criar-admin.mjs"
  },
  "dependencies": {
    "next": "^16.0.0",
    "react": "^19.2.0",
    "react-dom": "^19.2.0",
    "drizzle-orm": "^0.44.0",
    "postgres": "^3.4.5",
    "zod": "^4.1.0",
    "react-markdown": "^10.1.0",
    "remark-gfm": "^4.0.1",
    "server-only": "^0.0.1"
  },
  "devDependencies": {
    "drizzle-kit": "^0.31.0",
    "typescript": "^5.9.0",
    "@types/node": "^22.0.0",
    "@types/react": "^19.2.0",
    "@types/react-dom": "^19.2.0"
  },
  "engines": { "node": ">=20.12" }
}
```

- **Next.js App Router** com Server Components e Server Actions. Em Next 15/16, `params` e `searchParams` são **Promises** (`const { slug } = await params`), e `cookies()`/`headers()` também são assíncronos.
- **CSS puro** em `src/app/globals.css` (sem CSS-in-JS, sem Tailwind).
- **Fontes** via `next/font/google`: `Inter` (texto, variável `--fonte-texto`) e `Plus_Jakarta_Sans` pesos 600/700/800 (títulos, variável `--fonte-titulo`).
- `tsconfig`: `strict: true`, `moduleResolution: "bundler"`, alias `"@/*": ["./src/*"]`.

---

## 3. Estrutura de pastas

```
.
├── .env.example
├── .gitignore                 # node_modules, .next, .env, .env*.local, next-env.d.ts
├── drizzle.config.ts
├── next.config.ts
├── package.json
├── tsconfig.json
├── README.md
├── scripts/
│   └── criar-admin.mjs        # gera ADMIN_PASSWORD_HASH e ADMIN_TOTP_SECRET
└── src/
    ├── app/
    │   ├── layout.tsx         # html lang="pt-BR", fontes, metadata global
    │   ├── globals.css
    │   ├── not-found.tsx
    │   ├── robots.ts
    │   ├── sitemap.ts
    │   ├── feed.xml/route.ts  # RSS 2.0
    │   ├── (site)/            # NÚCLEO PÚBLICO
    │   │   ├── layout.tsx     # Cabeçalho + main#conteudo + Rodapé + link "pular para o conteúdo"
    │   │   ├── page.tsx       # Home
    │   │   ├── posts/[slug]/page.tsx
    │   │   ├── categoria/[slug]/page.tsx
    │   │   ├── busca/page.tsx
    │   │   └── sobre/page.tsx
    │   └── admin/             # NÚCLEO ADMIN
    │       ├── actions.ts     # "use server": salvarPost, excluirPost, sair
    │       ├── login/
    │       │   ├── page.tsx
    │       │   ├── actions.ts # "use server": entrar
    │       │   └── FormularioLogin.tsx   # "use client"
    │       └── (painel)/
    │           ├── layout.tsx            # requireAdmin() + cabeçalho do painel
    │           ├── page.tsx              # lista de textos
    │           ├── novo/page.tsx
    │           ├── [id]/page.tsx         # editar
    │           ├── FormularioPost.tsx    # "use client"
    │           └── BotaoExcluir.tsx      # "use client"
    ├── components/
    │   ├── Cabecalho.tsx
    │   ├── Rodape.tsx
    │   ├── Logo.tsx
    │   ├── Capa.tsx
    │   ├── CartaoPost.tsx
    │   ├── Markdown.tsx
    │   └── Icones.tsx         # SVGs inline: Busca, Seta, Rss, Usuario, Link
    ├── db/
    │   ├── schema.ts
    │   └── index.ts
    └── lib/
        ├── site.ts            # configuração editável (nome, textos, categorias, redes)
        ├── formato.ts         # formatarData, tempoLeitura, gerarSlug, gradienteDe
        ├── validacao.ts       # esquema Zod do post
        ├── posts.ts           # consultas
        ├── auth.ts            # sessões + requireAdmin
        ├── senha.ts           # verificação scrypt
        ├── totp.ts            # TOTP RFC 6238
        └── limite-tentativas.ts
```

---

## 4. Variáveis de ambiente (`.env.example`)

```bash
# Copie para .env.local. NUNCA versione o .env.local.
DATABASE_URL=postgres://usuario:senha@host:5432/blog?sslmode=require
SITE_URL=http://localhost:3000
# Gerados por: npm run admin:criar
ADMIN_PASSWORD_HASH=
ADMIN_TOTP_SECRET=
```

O formato do hash usa **apenas** `[A-Za-z0-9._-]`, **sem `$`**, porque o Next expande `$VAR` em arquivos `.env`.

---

## 5. Banco de dados (Drizzle + Postgres)

### 5.1 `src/db/schema.ts`

```ts
import { index, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  titulo: varchar("titulo", { length: 200 }).notNull(),
  resumo: varchar("resumo", { length: 400 }).notNull(),
  conteudo: text("conteudo").notNull(),                       // Markdown
  categoria: varchar("categoria", { length: 40 }).notNull(),
  capaUrl: text("capa_url"),                                  // opcional, só https
  status: varchar("status", { length: 20, enum: ["rascunho", "publicado"] }).notNull().default("rascunho"),
  publicadoEm: timestamp("publicado_em", { withTimezone: true }),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("posts_status_publicado_idx").on(t.status, t.publicadoEm),
  index("posts_categoria_idx").on(t.categoria),
]);

// O cookie guarda um token aleatório; aqui fica SÓ o sha256(token) em hex.
export const sessoes = pgTable("sessoes", {
  id: varchar("id", { length: 64 }).primaryKey(),
  expiraEm: timestamp("expira_em", { withTimezone: true }).notNull(),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});

// Falhas de login. chave = "ip:<ip>" ou "global".
export const tentativasLogin = pgTable("tentativas_login", {
  id: serial("id").primaryKey(),
  chave: varchar("chave", { length: 100 }).notNull(),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("tentativas_chave_data_idx").on(t.chave, t.criadoEm)]);

// Último passo TOTP aceito (anti-replay). Uma linha só: id = "admin".
export const totpUsado = pgTable("totp_usado", {
  id: varchar("id", { length: 20 }).primaryKey(),
  passo: varchar("passo", { length: 20 }).notNull(),
});

export type Post = typeof posts.$inferSelect;
```

### 5.2 `src/db/index.ts`
- `import "server-only"` na primeira linha.
- Cliente `postgres(DATABASE_URL, { max: produção ? 5 : 2, prepare: false })`. O `prepare: false` é necessário para poolers (Neon, Supabase, PgBouncer).
- Em desenvolvimento, reaproveitar o cliente em `globalThis` (por causa do hot reload).
- Exportar `db = drizzle(client, { schema })`.
- Lançar erro claro se `DATABASE_URL` não existir.

### 5.3 `drizzle.config.ts`
- Carregar `.env.local` e `.env` com `process.loadEnvFile(arquivo)` dentro de `try/catch`, porque o drizzle-kit não lê esses arquivos sozinho.
- `dialect: "postgresql"`, `schema: "./src/db/schema.ts"`, `out: "./drizzle"`, `strict: true`.

---

## 6. Segurança (requisitos obrigatórios)

### 6.1 Senha: `src/lib/senha.ts`
- Formato armazenado: `scrypt.<N>.<r>.<p>.<salt base64url>.<hash base64url>`, com N = 2^15, r = 8, p = 1, keylen = 64 e salt de 16 bytes.
- `verificarSenha(senha, armazenado): Promise<boolean>`:
  - fazer o parse e validar (6 partes; prefixo `scrypt`; N, r e p inteiros; salt ≥ 16 bytes; hash ≥ 32 bytes);
  - derivar com `crypto.scrypt` passando `maxmem: 128 * N * r * 2`;
  - comparar com `crypto.timingSafeEqual`;
  - qualquer erro retorna `false`.

### 6.2 TOTP: `src/lib/totp.ts` (RFC 6238, sem biblioteca)
- SHA-1, 6 dígitos, passo de 30 s, segredo em **base32**. Implementar o `base32Decode` à mão.
- `verificarTotp(segredo, codigo, agora = Date.now()): number | null`:
  - rejeitar se `codigo` não casar com `/^\d{6}$/`;
  - testar os passos `atual-1`, `atual` e `atual+1` com `timingSafeEqual`;
  - retornar o **passo** que bateu, ou `null`.
- `consumirPasso(passo): Promise<boolean>`: se o passo salvo em `totp_usado` for ≥ `passo`, retornar `false` (replay). Senão, fazer upsert (`onConflictDoUpdate`) e retornar `true`.
- **Testes obrigatórios** (vetores da RFC 6238, segredo base32 `GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ`):
  - `verificarTotp(s, "287082", 59_000) !== null`
  - `verificarTotp(s, "081804", 1_111_111_109_000) !== null`
  - `verificarTotp(s, "123456", 59_000) === null`

### 6.3 Limite de tentativas: `src/lib/limite-tentativas.ts`
- `obterIp()`: primeiro item de `x-forwarded-for`, senão `x-real-ip`, senão `"desconhecido"`, cortado em 64 caracteres.
- Janela de **15 minutos**: bloquear com **≥ 5 falhas por IP** ou **≥ 30 falhas globais**.
- `registrarFalha(ip)`: inserir duas linhas (`ip:<ip>` e `global`) e apagar registros com mais de 24 h.

### 6.4 Sessão: `src/lib/auth.ts`
- Cookie `__Host-sessao_admin` em produção e `sessao_admin` em desenvolvimento.
- Opções do cookie: `httpOnly: true`, `secure: produção`, `sameSite: "strict"`, `path: "/"` e `expires`. Validade de **12 horas**.
- `criarSessao()`: gerar o token com `randomBytes(32).toString("base64url")`, gravar `sha256(token)` em `sessoes`, apagar as sessões expiradas e setar o cookie.
- `sessaoValida`: envolver em `cache()` do React. Ler o cookie, rejeitar se ausente ou com mais de 100 caracteres, e buscar `id = sha256(token)` com `expiraEm > agora`.
- `requireAdmin()`: se a sessão não for válida, chamar `redirect("/admin/login")`.
- `encerrarSessao()`: apagar a linha no banco e **sobrescrever** o cookie com valor vazio e `expires: new Date(0)`, usando as mesmas opções. Não usar `cookies().delete`, porque cookies `__Host-` exigem `Secure` no momento da remoção.
- **Não usar middleware/proxy para autorização.** A checagem fica no layout do painel, em **cada página** do painel e em **cada Server Action**.

### 6.5 Login: `src/app/admin/login/actions.ts` (`"use server"`)
`entrar(estadoAnterior, formData): Promise<{ erro?: string }>`:
1. Sem `ADMIN_PASSWORD_HASH` ou `ADMIN_TOTP_SECRET`: retornar um erro orientando a rodar `npm run admin:criar`.
2. Se `estaBloqueado(ip)`: retornar "Muitas tentativas. Aguarde 15 minutos e tente de novo."
3. Ler `senha` (cortar em 256 caracteres) e `codigo` (sem espaços, cortar em 6).
4. Calcular **sempre** `senhaOk = await verificarSenha(...)` e `passo = verificarTotp(...)`.
5. Se `!senhaOk || passo === null || !(await consumirPasso(passo))`: chamar `registrarFalha(ip)`, esperar 500–1000 ms aleatórios e retornar a mensagem genérica "Senha ou código inválidos." (nunca dizer qual dos dois falhou).
6. Em caso de sucesso: `criarSessao()` e depois `redirect("/admin")`.

### 6.6 Cabeçalhos HTTP: `next.config.ts`
- `poweredByHeader: false` e `experimental.serverActions.bodySizeLimit: "512kb"`.
- Em todas as rotas (`/:path*`):
  - **CSP**: `default-src 'self'; script-src 'self' 'unsafe-inline'` (+ `'unsafe-eval'` só em dev)`; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; font-src 'self'; connect-src 'self'` (+ `ws:` em dev)`; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` (+ `upgrade-insecure-requests` em produção).
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`
  - `Cross-Origin-Opener-Policy: same-origin`
- Em `/admin/:path*`: `X-Robots-Tag: noindex, nofollow` e `Cache-Control: no-store`.

### 6.7 Outras regras
- **XSS**: o Markdown é renderizado com `react-markdown` + `remark-gfm` e a opção `skipHtml`. **Nunca** usar `rehype-raw` nem `dangerouslySetInnerHTML`.
- **SQL**: só consultas via Drizzle (parametrizadas). Na busca, escapar `\`, `%` e `_` antes de montar o padrão do `ILIKE`.
- **Validação**: Zod no servidor para todos os campos. A validação do navegador (`required`, `pattern`) é só conveniência.
- **CSRF**: as Server Actions já validam Origin/Host. Isso, somado ao cookie `SameSite=Strict`, é suficiente. Não criar rotas de API (`route.ts`) de escrita.
- **Consultas públicas** sempre filtram `status = 'publicado'`.
- **Links externos** no Markdown recebem `target="_blank" rel="noopener noreferrer nofollow"`. Imagens recebem `referrerPolicy="no-referrer"`.
- `robots.ts` bloqueia `/admin` (só para buscadores; quem protege de verdade é a autenticação).

---

## 7. Script `scripts/criar-admin.mjs`

Script Node puro (sem dependências):
1. Pedir a senha duas vezes, sem mostrá-la (sobrescrever `rl._writeToOutput` para imprimir `*`).
2. Exigir **mínimo de 14 caracteres** e que as duas digitações sejam iguais.
3. Gerar o salt (16 bytes) e o hash scrypt (N = 2^15, r = 8, p = 1, keylen 64, `maxmem: 128*N*r*2`).
4. Gerar o segredo TOTP: 20 bytes aleatórios em **base32** (implementar o encoder; conferir que `base32(Buffer.from("12345678901234567890")) === "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"`).
5. Imprimir:
   ```
   ADMIN_PASSWORD_HASH=scrypt.32768.8.1.<salt>.<hash>
   ADMIN_TOTP_SECRET=<base32>
   ```
   junto com a URI `otpauth://totp/Blog%20Admin:admin?secret=...&issuer=Blog%20Admin&algorithm=SHA1&digits=6&period=30` e as instruções para cadastrar no app autenticador.

---

## 8. Camada de dados e utilitários

### 8.1 `src/lib/site.ts` (configuração editável)
```ts
export const SITE = {
  nome: "Pontos de Vista",
  inicial: "P",
  slogan: "Ideias pessoais, ditas em voz alta.",
  descricao: "Um espaço pessoal para pensar em público: opiniões, reflexões e argumentos sobre o mundo, a tecnologia e a vida.",
  autor: "Seu Nome",
  url: process.env.SITE_URL ?? "http://localhost:3000",
  fusoHorario: "America/Manaus",
  heroTitulo: ["Reflexão.", "Opinião."],
  heroDestaque: "Diálogo.",
  redes: [
    { nome: "X", url: "https://x.com/" },
    { nome: "LinkedIn", url: "https://www.linkedin.com/" },
    { nome: "GitHub", url: "https://github.com/" },
  ],
} as const;

export const CATEGORIAS = [
  { slug: "sociedade", nome: "Sociedade" },
  { slug: "tecnologia", nome: "Tecnologia" },
  { slug: "cultura", nome: "Cultura" },
  { slug: "filosofia", nome: "Filosofia" },
  { slug: "economia", nome: "Economia" },
  { slug: "cotidiano", nome: "Cotidiano" },
] as const;
// Exportar também: CategoriaSlug, SLUGS_CATEGORIAS (tupla não vazia para z.enum) e nomeCategoria(slug).
```

### 8.2 `src/lib/formato.ts`
- `formatarData(data)`: `Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", year: "numeric", timeZone: SITE.fusoHorario })`.
- `tempoLeitura(md)`: 200 palavras por minuto, mínimo 1, no formato `"N min de leitura"`.
- `gerarSlug(texto)`: normalizar NFD, remover acentos, deixar em minúsculas, trocar não alfanuméricos por `-`, aparar os hífens das pontas e cortar em 120 caracteres.
- `gradienteDe(semente)`: hash simples da string → matiz entre 220 e 330. Retornar **uma única linha** CSS com 2 `radial-gradient` (matiz e matiz+60) e um `linear-gradient` escuro. Serve de capa para posts sem imagem.

### 8.3 `src/lib/validacao.ts` (Zod)
| Campo | Regra |
|---|---|
| `id` | `z.coerce.number().int().positive().optional()` |
| `titulo` | trim, 3–200 |
| `slug` | trim, ≤120, regex `^([a-z0-9]+(-[a-z0-9]+)*)?$` (vazio permitido: o slug é gerado a partir do título) |
| `resumo` | trim, 10–400 |
| `conteudo` | trim, 1–100 000 |
| `categoria` | `z.enum(SLUGS_CATEGORIAS)` |
| `capaUrl` | trim, ≤500, vazio **ou** URL com `protocol === "https:"` (validar com `new URL` em try/catch) |
| `status` | `z.enum(["rascunho", "publicado"])` |

Mensagens de erro em português. Exportar o tipo `EstadoFormulario = { ok?, mensagem?, erros?: Partial<Record<campo, string>>, valores?: Partial<Record<campo, string>> }` e a função `errosPorCampo(zodError)`, que percorre `error.issues` e pega o primeiro erro de cada campo. Não usar `.flatten()`, que muda entre versões do Zod.

### 8.4 `src/lib/posts.ts` (`import "server-only"`)
- **Públicas** (sempre com `status = 'publicado'`, ordenadas por `publicadoEm desc`):
  - `listarPublicados({ limite = 50, categoria? })`
  - `buscarPublicadoPorSlug(slug)`
  - `pesquisarPublicados(termo)`: `ILIKE` em título, resumo e conteúdo, com limite de 30.
- **Admin** (chamar só depois de `requireAdmin()`):
  - `listarTodos()`: id, título, slug, status, categoria, publicadoEm e atualizadoEm, ordenados por `atualizadoEm desc`.
  - `buscarPorId(id)`

---

## 9. Server Actions do admin: `src/app/admin/actions.ts`

```ts
"use server";
// ATENÇÃO: toda função exportada aqui é um endpoint público → requireAdmin() primeiro.
```

**`salvarPost(estadoAnterior, formData): Promise<EstadoFormulario>`**
1. `await requireAdmin()`.
2. Ler só os campos conhecidos (`id`, `titulo`, `slug`, `resumo`, `conteudo`, `categoria`, `capaUrl`, `status`), ignorando `id` vazio.
3. `safeParse`. Em caso de erro, retornar `{ erros, valores: bruto, mensagem: "Revise os campos destacados." }`.
4. `slug = dados.slug || gerarSlug(dados.titulo)`.
5. Se houver `id`, carregar o post anterior. Se não existir, retornar um erro.
6. `publicadoEm`: manter o valor anterior. Se o post está sendo publicado agora e não havia data, usar `new Date()`.
7. Fazer update ou insert (`returning({ id })`), sempre com `atualizadoEm = agora` e `capaUrl` vazio gravado como `null`.
8. Se o erro do Postgres tiver código `23505` (em `e.code` ou `e.cause.code`), retornar `{ erros: { slug: "Já existe um post com esse slug." } }`.
9. Chamar `revalidatePath` em `/`, `/categoria/[slug]` (tipo `"page"`), `/feed.xml`, `/posts/<slug>` (e o slug antigo, se mudou) e `/admin`.
10. `redirect(\`/admin/${id}?salvo=1\`)`.

**`excluirPost(formData)`**: `requireAdmin()`, validar que `id` é um inteiro positivo, `delete ... returning({ slug })`, revalidar e `redirect("/admin")`.

**`sair()`**: `encerrarSessao()` e depois `redirect("/admin/login")`.

---

## 10. Páginas

### 10.1 Públicas (grupo `(site)`)
| Rota | Detalhes |
|---|---|
| `/` | `revalidate = 3600`. Busca 7 publicados. O 1º vira **destaque** no hero e os demais vão para a grade "Textos recentes" (se só houver 1, ele aparece na grade também). Estado vazio: "Nenhum texto publicado ainda. Volte em breve." |
| `/posts/[slug]` | `revalidate = 3600`, `generateStaticParams` retorna `[]`. Validar o slug com `/^[a-z0-9-]{1,120}$/` e chamar `notFound()` se não existir ou não estiver publicado. `generateMetadata` com title, description, canonical e openGraph do tipo `article`. Layout: meta (categoria com link, data, tempo de leitura), h1, resumo, capa (16:8), Markdown e rodapé "Escrito por {autor}. Este texto expressa uma opinião pessoal." + botão "← Voltar ao início". |
| `/categoria/[slug]` | `generateStaticParams` com todas as categorias. Categoria inválida chama `notFound()`. Faixa de chips com a categoria atual ativa (`aria-current="page"`) e grade de cartões. |
| `/busca?q=` | Dinâmica. O termo é cortado em 100 caracteres. Com ≥ 2 caracteres faz a busca; senão, lista todos. Título "Resultados para “termo”" ou "Todos os textos". |
| `/sobre` | Texto estático de apresentação usando `SITE.autor`. |
| `/feed.xml` | RSS 2.0 com os 30 últimos publicados e escape XML de `< > & ' "`. Header `application/rss+xml; charset=utf-8`. |
| `/sitemap.xml` | Home, sobre, categorias e posts publicados (com `lastModified`). |

### 10.2 Admin
| Rota | Detalhes |
|---|---|
| `/admin/login` | Se já estiver logado, redireciona para `/admin`. Cartão "Área do autor" com campos senha (`autocomplete="current-password"`) e código (`inputMode="numeric"`, `autocomplete="one-time-code"`, `pattern="\d{6}"`). Usa `useActionState`, com botão "Verificando…" enquanto está pendente e erro em `role="alert"`. |
| `(painel)/layout.tsx` | `await requireAdmin()`. Cabeçalho com Logo, links "Textos", "Novo texto", "Ver site ↗" e um form com botão "Sair" (action `sair`). Metadata com `robots: { index: false }`. |
| `/admin` | Tabela com Título (link), Categoria, Status (pílula verde "Publicado" ou amarela "Rascunho"), Atualizado e Ações ("Ver ↗" se publicado, "Editar"). Botão "+ Novo texto". |
| `/admin/novo` | `FormularioPost` vazio. |
| `/admin/[id]` | Validar o id e chamar `notFound()` se não existir. Mostra o alerta verde "Salvo com sucesso e publicado."/"…como rascunho." quando houver `?salvo=1`. Tem `BotaoExcluir` no topo e `FormularioPost` preenchido. |

### 10.3 `FormularioPost` (`"use client"`)
- `useActionState(salvarPost, {})`.
- Campos: Título; Slug + Categoria (lado a lado); Resumo (textarea, 2 linhas); Imagem de capa (url, opcional); Conteúdo.
- O conteúdo tem duas **abas**, "Escrever" e "Pré-visualizar" (`role="tablist"`). O textarea é controlado por estado, com fonte monoespaçada e altura mínima de 420px. A prévia usa `ReactMarkdown` + `remarkGfm` + `skipHtml`. Mostrar a dica: `**negrito**, _itálico_, ## título, > citação, [link](https://…)`.
- Rodapé do formulário: rádios Rascunho/Publicado e botão "Salvar" (com o texto "Salvando…" enquanto pendente).
- Mostrar o erro de cada campo abaixo dele, com a borda vermelha.
- **Importante (React 19):** depois de um action, os campos não controlados são resetados. Por isso, quando vier `estado.valores`, use esses valores como `defaultValue` e mude a `key` do `<form>` (por exemplo `JSON.stringify(estado.valores)`) para remontar os campos com o que foi digitado.

### 10.4 `BotaoExcluir` (`"use client"`)
Confirmação em **dois cliques**, sem `window.confirm`. O botão "Excluir" passa a mostrar "Excluir de vez? Não dá para desfazer." + "Sim, excluir" (form com action `excluirPost` e um `input hidden` com o id) + "Cancelar".

---

## 11. Design visual (layout de referência)

Estilo: **tema escuro, moderno, tecnológico**, com acentos em **gradiente roxo → magenta → rosa**, cantos arredondados, vidro fosco (backdrop-blur) e brilhos suaves.

### 11.1 Tokens (`:root` em `globals.css`)
```css
--fundo: #07071a;  --fundo-2: #0c0c24;  --superficie: #12122e;  --superficie-2: #191940;
--borda: rgb(255 255 255 / .08);  --borda-forte: rgb(255 255 255 / .16);
--texto: #eeecff;  --texto-suave: #a6a3c9;
--roxo: #7c5cff;  --violeta: #a855f7;  --rosa: #ec4899;
--gradiente: linear-gradient(95deg, #8b5cf6 0%, #c04ef0 50%, #ec4899 100%);
--perigo: #f87171;  --ok: #34d399;
--raio: 18px;  --raio-p: 12px;  --largura: 1200px;
--sombra: 0 20px 60px -20px rgb(124 92 255 / .35);
```
O `body` tem fundo `--fundo` com dois brilhos `radial-gradient`: um roxo no canto superior direito e um rosa suave à esquerda. Títulos usam `--fonte-titulo`, com `letter-spacing: -0.02em`.

### 11.2 Componentes, de cima para baixo (home)
1. **Cabeçalho fixo** (sticky, 72px, fundo `rgb(7 7 26 / .72)` + `backdrop-filter: blur(14px)`, borda inferior):
   - à esquerda, o **Logo**: quadrado 34×34 com raio de 10px e fundo `--gradiente`, contendo a inicial em branco, seguido do nome do site em negrito;
   - no centro, a **nav** em cinza suave: Início · Categorias (`/#categorias`) · Sobre · Arquivo (`/busca`);
   - à direita, a **busca compacta** em pílula com ícone de lupa (form GET para `/busca`) e o botão em pílula com gradiente **"Assinar"** com ícone de RSS (link para `/feed.xml`).
2. **Hero** em 2 colunas (1fr / 1.05fr), com padding vertical generoso:
   - **Esquerda:** selo em pílula "✦ Pensamentos em público" (fundo violeta translúcido com borda violeta). Abaixo, o H1 enorme (`clamp(2.6rem, 5.4vw, 4.4rem)`, peso 800) em três linhas: "Reflexão." / "Opinião." / **"Diálogo."**, sendo a última com **texto em gradiente** (`background-clip: text`). Depois, o parágrafo de descrição em cinza suave e dois botões: **"Ler os textos →"** (gradiente, link `#recentes`) e **"Quem escreve"** (fantasma translúcido com ícone de usuário num círculo, link `/sobre`).
   - **Direita:** imagem grande (proporção 5:4, raio de 28px, borda e sombra roxa) com a capa do post em destaque. Sem destaque, mostrar uma arte de orbes em gradiente (roxo, rosa, azul-ciano sobre azul-marinho). Sobreposto no canto inferior esquerdo, um **cartão de vidro** (máx. 24rem, fundo `rgb(10 10 30 / .7)` + blur) com um círculo em gradiente contendo a inicial, o texto pequeno "Destaque · Categoria", o título em negrito (2 linhas no máximo) e um círculo com seta à direita. Esse cartão é um link para o post.
3. **Faixa de categorias** (`id="categorias"`): barra arredondada com fundo quase transparente e borda, com rolagem horizontal. Contém chips em pílula: "Tudo" (ativo: fundo roxo translúcido e borda roxa) + uma por categoria.
4. **"Textos recentes"** (`id="recentes"`): cabeçalho com H2 à esquerda e o link "Ver todos →" à direita. Abaixo, uma **grade de 3 colunas** de cartões:
   - o cartão tem raio de 18px, fundo em gradiente vertical (`--superficie` → `--fundo-2`) e borda sutil. No hover, sobe 4px, ganha borda violeta e sombra;
   - a mídia tem proporção 16:10 (imagem de capa ou gradiente gerado);
   - o corpo traz uma **etiqueta** da categoria (maiúsculas, 0.72rem, cor `#f0abfc`, fundo magenta translúcido) + a data, o título h3 e o resumo em cinza (3 linhas no máximo).
5. **Rodapé** em 3 colunas:
   - Logo + slogan;
   - redes sociais em botões pequenos com borda (abrem em nova aba com `rel="noopener noreferrer me"`);
   - caixa "Acompanhe os novos textos" com o texto "Sem cadastro e sem e-mail: assine pelo RSS no seu leitor favorito." e o botão "Feed RSS".
   - Linha final: "© {ano} {autor}. As opiniões aqui são pessoais."

### 11.3 Outros estilos
- **Botões** em pílula (`border-radius: 999px`), nas variantes `primario` (gradiente com sombra rosada), `fantasma`, `pequeno`, `perigo` e `perigo-suave`.
- **Artigo:** largura máxima de 780px. A classe `.prosa` tem corpo de 1.08rem, `line-height` de 1.8, links lilás sublinhados, `blockquote` com barra violeta à esquerda e fundo violeta translúcido, e `code`/`pre` em superfície escura.
- **Painel:** cartões `.painel-cartao`, inputs escuros com foco violeta (borda + anel de 3px), tabela com cabeçalho em `--superficie` e alertas de erro (vermelho translúcido) e de sucesso (verde translúcido).
- **Acessibilidade:** link "Pular para o conteúdo", `:focus-visible` com contorno violeta, `.sr-only` nos labels de busca e `prefers-reduced-motion` desligando as transições.
- **Responsivo:**
  - ≤ 960px: o hero passa a 1 coluna, a grade a 2 colunas e o rodapé a 1 coluna; a nav pública some, mas a nav do painel continua visível.
  - ≤ 620px: a grade e os campos lado a lado passam a 1 coluna e a busca compacta some.

---

## 12. Componentes compartilhados

- **`Capa`** (`{ url, semente, alt?, className?, prioridade? }`): com `url`, renderiza `<img>` (`loading` lazy/eager, `decoding="async"`, `referrerPolicy="no-referrer"`). Sem `url`, renderiza uma `<div>` com `style={{ background: gradienteDe(semente) }}` e `aria-hidden`.
- **`CartaoPost`** (`{ post }`): `<article>` com link para o post inteiro.
- **`Markdown`**: veja 6.7. Sobrescreve `a` (links externos) e `img` (lazy, no-referrer).
- **`Icones`**: SVGs inline em 24×24, com `stroke="currentColor"`, `strokeWidth={2}` e `aria-hidden`.

---

## 13. Ordem de implementação (fases)

1. **Base:** `package.json`, `tsconfig.json`, `next.config.ts`, `.gitignore` e `.env.example`.
2. **Banco:** `schema.ts`, `db/index.ts` e `drizzle.config.ts`.
3. **Segurança:** `senha.ts`, `totp.ts` (rodar os testes da 6.2), `limite-tentativas.ts`, `auth.ts` e `scripts/criar-admin.mjs`.
4. **Dados:** `site.ts`, `formato.ts`, `validacao.ts` e `posts.ts`.
5. **Público:** layout raiz, `globals.css`, componentes e páginas do grupo `(site)`, além de feed, sitemap, robots e not-found.
6. **Admin:** login (page, action, form), actions do painel, layout do painel, lista, novo, editar, formulário e botão de excluir.
7. **README** com setup, deploy e o checklist de segurança.
8. **Verificação final** (seção 14).

---

## 14. Critérios de aceite (checklist)

**Funcional**
- [ ] `npm run admin:criar` gera variáveis que, coladas no `.env.local`, permitem fazer login com a senha + código do app autenticador.
- [ ] Criar um texto como **rascunho**: ele aparece em `/admin`, mas **não** em `/`, `/posts/<slug>` (404), `/busca`, `/feed.xml` nem `/sitemap.xml`.
- [ ] Publicar: o texto aparece imediatamente na home (graças à revalidação) e tem `publicadoEm` definido. Editar depois **não** muda o `publicadoEm`.
- [ ] Slug vazio é gerado a partir do título (ex.: "Ação & Reação!" vira `acao-reacao`). Slug duplicado mostra o erro no campo.
- [ ] Um erro de validação mantém o que foi digitado no formulário.
- [ ] Excluir pede dois cliques e remove o texto do site.
- [ ] "Sair" invalida a sessão: voltar para `/admin` redireciona para o login.

**Segurança**
- [ ] Acessar `/admin`, `/admin/novo` ou `/admin/1` sem sessão redireciona para `/admin/login`.
- [ ] Chamar `salvarPost`/`excluirPost` sem sessão (por exemplo, repetindo a requisição da Server Action pelo DevTools) é bloqueado.
- [ ] A 6ª senha errada seguida do mesmo IP em 15 min retorna "Muitas tentativas".
- [ ] O mesmo código TOTP não funciona duas vezes.
- [ ] O conteúdo `<script>alert(1)</script>` e o link `[x](javascript:alert(1))` são renderizados de forma inofensiva.
- [ ] Uma busca por `%` ou `_` não retorna tudo.
- [ ] Os cabeçalhos de resposta incluem CSP, HSTS, `X-Frame-Options: DENY` e `nosniff`. `/admin` tem `X-Robots-Tag: noindex` e `Cache-Control: no-store`.
- [ ] Em produção, o cookie se chama `__Host-sessao_admin` e é `HttpOnly; Secure; SameSite=Strict`.
- [ ] A tabela `sessoes` guarda apenas hashes (64 caracteres hex), nunca o token.
- [ ] `npm run typecheck` e `npm run build` passam sem erros.

---

## 15. Setup e deploy (para o README)

```bash
npm install
cp .env.example .env.local     # preencher DATABASE_URL e SITE_URL
npm run admin:criar            # colar as 2 variáveis no .env.local e cadastrar o TOTP no app
npm run db:push                # criar as tabelas
npm run dev                    # http://localhost:3000 e /admin
```

- **Postgres local:** `docker run -d --name blog-db -e POSTGRES_PASSWORD=troque -e POSTGRES_DB=blog -p 5432:5432 postgres:17`
- **Vercel + Neon:** criar o banco no Neon, rodar `db:push` apontando para ele e configurar as 4 variáveis na Vercel. O build precisa do `DATABASE_URL`, porque a home é gerada no build.
- **VPS:** `npm run build && npm start` atrás de Nginx ou Caddy com HTTPS, repassando `X-Forwarded-For`.
- **Trocar a senha:** rodar `admin:criar` de novo, atualizar as variáveis e executar `DELETE FROM sessoes;` para derrubar as sessões abertas.
