# 📝 Pontos de Vista

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Drizzle](https://img.shields.io/badge/Drizzle_ORM-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

🔗 **Site no ar:** https://blogpov-five.vercel.app

<!-- Adicione aqui um print da página inicial e outro do painel administrativo -->
<!-- ![Página inicial](docs/home.png) -->

## Sobre o projeto

**Pontos de Vista** é um blog pessoal com um painel administrativo próprio para escrever, editar e publicar textos sobre sociedade, tecnologia, cultura, filosofia e cotidiano.

### Para que serve

- **Publicar textos:** os textos são escritos em Markdown, organizados por categoria e publicados quando estiverem prontos.
- **Manter rascunhos privados:** textos em rascunho ficam fora do site, do RSS e do sitemap.
- **Ser encontrado:** o blog tem busca, categorias, feed RSS e sitemap para mecanismos de busca.

### Por que este projeto existe

Eu queria construir uma aplicação completa, do banco de dados ao deploy, sem usar um serviço pronto de autenticação. O foco principal foi **segurança**: o painel administrativo é a parte mais sensível do sistema, e cada camada de proteção foi implementada e documentada.

## ✨ Funcionalidades

**Site público**
- Página inicial com texto em destaque e textos recentes
- Filtro por categoria e busca por texto
- Página de cada texto, renderizada a partir de Markdown
- Feed RSS (`/feed.xml`), `sitemap.xml` e `robots.txt`

**Painel administrativo (`/admin`)**
- Login com senha e código de aplicativo autenticador (2FA)
- Criar, editar, publicar e excluir textos
- Upload de imagem de capa (JPEG, PNG ou WebP, até 5 MB)

## 🔒 Segurança

| Proteção | Como foi feita |
|---|---|
| Senha | Hash com **scrypt** (senha de no mínimo 14 caracteres) |
| Dois fatores | **TOTP** (Google Authenticator, Authy etc.), e cada código só pode ser usado uma vez |
| Sessão | Token aleatório de 32 bytes; o banco guarda só o **hash SHA-256**, nunca o token |
| Cookie | `HttpOnly`, `SameSite=Strict`, `Secure` e prefixo `__Host-` em produção; expira em 12 horas |
| Força bruta | Bloqueio após 5 falhas por IP ou 30 falhas no total em 15 minutos, com atraso aleatório na resposta |
| Autorização | Toda ação administrativa verifica a sessão de novo no servidor |
| Upload | Confere a origem da requisição, exige sessão válida e restringe tipo, tamanho e nome do arquivo |
| Conteúdo | O Markdown não aceita HTML puro (`skipHtml`), o que evita XSS |
| Validação | Dados de entrada validados com **Zod** |

## 🛠️ Tecnologias

| Camada | Tecnologia |
|---|---|
| Front-end e back-end | Next.js 16 (App Router e Server Actions), React 19, TypeScript |
| Banco de dados | PostgreSQL (Neon em produção) |
| ORM | Drizzle ORM e Drizzle Kit |
| Validação | Zod |
| Imagens | Vercel Blob |
| Deploy | Vercel |

## 🗂️ Estrutura do projeto

```
src/
├── app/
│   ├── (site)/          # páginas públicas: início, busca, categoria, post, sobre
│   ├── admin/           # painel: login, listagem, criação e edição de posts
│   ├── api/capas/       # rota de upload de imagens
│   ├── feed.xml/        # feed RSS
│   ├── sitemap.ts
│   └── robots.ts
├── components/          # componentes visuais
├── db/                  # conexão e schema do banco (Drizzle)
└── lib/                 # autenticação, senha, TOTP, limite de tentativas, validação
scripts/
└── criar-admin.mjs      # gera o hash da senha e o segredo TOTP
```

### Banco de dados

```mermaid
erDiagram
    posts {
        serial id PK
        varchar slug UK
        varchar titulo
        varchar resumo
        text conteudo
        varchar categoria
        text capa_url
        varchar status "rascunho | publicado"
        timestamp publicado_em
    }
    sessoes {
        varchar id PK "hash do token"
        timestamp expira_em
    }
    tentativas_login {
        serial id PK
        varchar chave "ip:x ou global"
        timestamp criado_em
    }
    totp_usado {
        varchar id PK
        varchar passo
    }
```

## 🚀 Como rodar localmente

### Pré-requisitos

- Node.js 20.12 ou superior
- Um banco PostgreSQL: uma conta gratuita no [Neon](https://neon.tech) **ou** Docker

### Passo a passo

```bash
# 1. Clonar e instalar
git clone https://github.com/samyr-melo/Blog-POV.git
cd Blog-POV
npm install

# 2. Criar o arquivo de ambiente
cp .env.example .env.local
```

No Windows (PowerShell), use `Copy-Item .env.example .env.local`.

**3. Configurar o banco**

- **Neon:** copie a URL com pooler para `DATABASE_URL` e a URL direta para `DATABASE_URL_UNPOOLED`.
- **Docker:** rode o comando abaixo e use a mesma URL nas duas variáveis.

```bash
docker run -d --name blog-db -e POSTGRES_PASSWORD=troque -e POSTGRES_DB=blog -p 5432:5432 postgres:17
# DATABASE_URL=postgres://postgres:troque@localhost:5432/blog?sslmode=disable
```

**4. Criar o administrador**

```bash
npm run admin:criar
```

Digite uma senha com 14 caracteres ou mais. O comando mostra `ADMIN_PASSWORD_HASH` e `ADMIN_TOTP_SECRET`: cole os dois no `.env.local` e cadastre o segredo TOTP no seu aplicativo autenticador.

**5. Criar as tabelas e iniciar**

```bash
npm run db:push
npm run dev
```

- Site: http://localhost:3000
- Painel: http://localhost:3000/admin

### Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `DATABASE_URL` | Sim | Conexão com o Postgres (com pooler no Neon) |
| `DATABASE_URL_UNPOOLED` | Sim | Conexão direta, usada pelo Drizzle Kit |
| `SITE_URL` | Sim | URL pública do site (usada no RSS e no sitemap) |
| `ADMIN_PASSWORD_HASH` | Sim | Gerada por `npm run admin:criar` |
| `ADMIN_TOTP_SECRET` | Sim | Gerada por `npm run admin:criar` |
| `BLOB_READ_WRITE_TOKEN` | Só para upload de capas | Token da Vercel Blob Store |

> Nunca versione o `.env.local`. Ele já está no `.gitignore`.

## ☁️ Deploy (Vercel + Neon)

1. Crie o banco no Neon e rode `npm run db:push` apontando para ele.
2. Importe o repositório na Vercel.
3. Em **Settings → Environment Variables**, cadastre as variáveis da tabela acima.
4. Para usar capas, crie uma **Blob Store** pública na Vercel e conecte-a ao projeto.
5. Faça o deploy. Ao alterar variáveis depois, é preciso fazer **Redeploy**.

### Trocar a senha do administrador

Rode `npm run admin:criar` de novo, atualize as variáveis na Vercel, faça o redeploy e apague as sessões ativas com `DELETE FROM sessoes;`.

## 📌 Próximos passos

- [ ] Testes automatizados para senha, TOTP, limite de tentativas e validação
- [ ] CI com GitHub Actions (typecheck, lint e testes)
- [ ] Migrations versionadas com `drizzle-kit generate` e `migrate`
- [ ] Contador de visualizações por texto

## 👤 Autor

**Samyr Melo**, desenvolvedor full stack em Manaus – AM
[LinkedIn](https://www.linkedin.com/in/dev-samyrmelo) · [GitHub](https://github.com/samyr-melo)
