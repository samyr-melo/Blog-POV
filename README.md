# Pontos de Vista

Blog pessoal em Next.js, Postgres e Drizzle.

## Configuração local

```bash
npm install
cp .env.example .env.local
npm run admin:criar
npm run db:push
npm run dev
```

Preencha `DATABASE_URL`, `SITE_URL`, `ADMIN_PASSWORD_HASH` e `ADMIN_TOTP_SECRET` no `.env.local`.
Para enviar capas localmente, conecte uma Vercel Blob Store ao projeto e configure também `BLOB_READ_WRITE_TOKEN` no `.env.local`.

Postgres local:

```bash
docker run -d --name blog-db -e POSTGRES_PASSWORD=troque -e POSTGRES_DB=blog -p 5432:5432 postgres:17
```

URL de exemplo: `postgres://postgres:troque@localhost:5432/blog?sslmode=disable`.

## Deploy

### Vercel + Neon

Crie o banco no Neon, execute `npm run db:push` com `DATABASE_URL`, configure as variáveis necessárias no projeto da Vercel e faça o deploy.

Para capas: no painel da Vercel, crie uma Blob Store com acesso **público**, marque a opção para adicionar `BLOB_READ_WRITE_TOKEN` e conecte a store aos ambientes desejados. Para desenvolvimento local, adicione esse token ao `.env.local` ou use `vercel env pull`. Nunca versione ou compartilhe o token. O painel aceita JPEG, PNG e WebP de até 5 MB; o envio exige uma sessão administrativa válida.

### VPS

Execute `npm run build && npm start` atrás de Nginx/Caddy com HTTPS e encaminhamento de `X-Forwarded-For`.

## Segurança

- Configure uma senha com pelo menos 14 caracteres e um aplicativo autenticador TOTP.
- O painel exige sessão válida e todas as ações administrativas verificam novamente a sessão.
- O cookie usa `HttpOnly`, `SameSite=Strict` e `Secure` em produção.
- Rascunhos ficam fora de todas as consultas públicas, RSS e sitemap.
- O Markdown usa `skipHtml` e não permite HTML cru ou `dangerouslySetInnerHTML`.
- Para trocar a senha, execute `npm run admin:criar`, atualize as variáveis e apague as sessões existentes: `DELETE FROM sessoes;`.
