# Pontos de Vista

O site está publicado em: https://blogpov-five.vercel.app/

Blog pessoal em Next.js, Postgres e Drizzle.

## Configuração local com Neon

O projeto pode ser usado com o banco hospedado no Neon. **Não é necessário iniciar Docker** para essa opção.

### Pré-requisitos

- Node.js 20.12 ou superior.
- Conta no Neon com um banco Postgres criado.
- npm (incluído no Node.js).
- Opcional: Docker apenas para a opção de banco PostgreSQL local descrita abaixo.

### Passo a passo

1. Abra o terminal na pasta raiz do projeto:

```powershell
cd "C:\Users\samyr\OneDrive\Área de Trabalho\Documentos\Projetos Pessoais\Blog POV"
```

Confirme que o terminal está na pasta correta antes de executar os próximos comandos:

```powershell
Get-Location
```

2. Instale as dependências:

```powershell
npm install
```

3. Crie o arquivo de ambiente local:

```powershell
Copy-Item .env.example .env.local
```

No Terminal do PowerShell ou no terminal integrado do VS Code, o comando acima cria `.env.local` a partir de `.env.example`. Se estiver usando o Prompt de Comando (`cmd.exe`), use `copy .env.example .env.local`.

4. No painel do Neon, copie as duas strings de conexão do banco:

- A URL do pooler para `DATABASE_URL`.
- A URL direta, sem `-pooler`, para `DATABASE_URL_UNPOOLED`.

Preencha o `.env.local`:

```dotenv
DATABASE_URL='postgresql://usuario:senha@host-pooler.neon.tech/neondb?sslmode=require&channel_binding=require'
DATABASE_URL_UNPOOLED='postgresql://usuario:senha@host.neon.tech/neondb?sslmode=require&channel_binding=require'
SITE_URL=http://localhost:3000
ADMIN_PASSWORD_HASH=
ADMIN_TOTP_SECRET=
BLOB_READ_WRITE_TOKEN=
```

Substitua os valores de exemplo pelas strings fornecidas pelo Neon. Não use aspas dentro das próprias credenciais e não envie esse arquivo para o Git.

5. Gere a senha de administrador e o segredo TOTP:

```powershell
npm run admin:criar
```

Digite uma frase longa com 14 caracteres ou mais. O comando imprime duas linhas no formato `ADMIN_PASSWORD_HASH=...` e `ADMIN_TOTP_SECRET=...`. Cole essas linhas no `.env.local`, substituindo os valores vazios. Depois, cadastre a URI ou a chave TOTP exibida no comando em um aplicativo autenticador.

6. Crie as tabelas no Neon:

```powershell
npm run db:push
```

Confira no console do Neon, em **Tables**, se existem `posts`, `sessoes`, `tentativas_login` e `totp_usado`.

7. Inicie o servidor de desenvolvimento:

```powershell
npm run dev
```

Abra `http://localhost:3000`. O painel administrativo fica em `http://localhost:3000/admin`.

### Banco PostgreSQL local com Docker

Essa opção substitui o Neon e não é necessária para o fluxo acima.

Com Docker Desktop iniciado, execute na raiz do projeto:

```powershell
docker run -d --name blog-db -e POSTGRES_PASSWORD=troque -e POSTGRES_DB=blog -p 5432:5432 postgres:17
```

Configure no `.env.local`:

```dotenv
DATABASE_URL='postgres://postgres:troque@localhost:5432/blog?sslmode=disable'
DATABASE_URL_UNPOOLED='postgres://postgres:troque@localhost:5432/blog?sslmode=disable'
```

Depois execute `npm run db:push` e `npm run dev`. Para enviar capas localmente, conecte uma Vercel Blob Store ao projeto e configure `BLOB_READ_WRITE_TOKEN` no `.env.local`.

## Deploy

### Vercel + Neon

Crie o banco no Neon, execute `npm run db:push` com `DATABASE_URL`, configure as variáveis necessárias no projeto da Vercel e faça o deploy.

Na Vercel, abra **Project Settings > Environment Variables** e cadastre estas variáveis para os ambientes **Production**, **Preview** e **Development**:

```dotenv
DATABASE_URL='postgresql://usuario:senha@host-pooler.neon.tech/neondb?sslmode=require&channel_binding=require'
DATABASE_URL_UNPOOLED='postgresql://usuario:senha@host.neon.tech/neondb?sslmode=require&channel_binding=require'
SITE_URL=https://seu-dominio.vercel.app
ADMIN_PASSWORD_HASH=scrypt....
ADMIN_TOTP_SECRET=...
BLOB_READ_WRITE_TOKEN=
```

`DATABASE_URL` e `DATABASE_URL_UNPOOLED` são opcionais para o build, mas ambas devem apontar para o mesmo banco Neon.
`SITE_URL` deve usar o domínio HTTPS definitivo do projeto.
`BLOB_READ_WRITE_TOKEN` é obrigatório somente se o upload de capas estiver em uso.

Após cadastrar ou alterar as variáveis, vá em **Deployments**, abra o menu do último deployment e selecione **Redeploy**. Em **Redeploy**, confirme o uso das variáveis atualizadas. Alterar uma variável não atualiza automaticamente um deployment já concluído.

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
