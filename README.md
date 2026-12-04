# Lume — vitrine de modelos de site

O cliente escolhe um modelo, preenche o pedido e conversa com a secretaria por um chat ao vivo.
A secretaria acompanha tudo num painel.

**Stack:** SvelteKit 3 (Svelte 5, runes) · TypeScript · Tailwind v4 · Node (adapter-node) ·
Prisma 7 + PostgreSQL (Neon) · Redis · hospedagem pensada para o Railway.

## Fluxo

1. **Catálogo** (`/`): busca e filtro por categoria. Lista vem do banco, com cache de 60s no Redis.
2. **Modelo** (`/modelos/[slug]`): prévia ao vivo em `<iframe>` (computador/celular).
3. **Pedido** (`/modelos/[slug]/pedido`): formulário validado com Zod, campo-isca anti-robô e
   rate limit de 5 pedidos/hora por IP. Ao enviar, o cliente vai para o link secreto do pedido.
4. **Acompanhamento** (`/pedido/[token]`): status + chat. **O cliente não tem conta:** quem tem o
   link (token aleatório de 24 bytes) acompanha o pedido.
5. **Painel** (`/admin`): login da secretaria, contadores por status, lista com mensagens não lidas,
   detalhe com tudo o que o cliente enviou, checklist interno, troca de status e chat.
   Atualiza sozinho quando chega pedido ou mensagem.

## Estrutura

```
prisma/
  schema.prisma            Modelo, Pedido, Mensagem, Admin
  seed.ts                  modelos iniciais + acesso da secretaria
static/previews/<slug>/    o HTML de cada modelo (HTML + CSS + animações), servido como arquivo estático
src/
  env.ts                   variáveis de ambiente validadas na subida (falha no boot se faltar)
  hooks.server.ts          sessão do painel, proteção de /admin, cabeçalhos de segurança
  lib/
    components/            Logo, Chat (compartilhado cliente/secretaria), admin/
    server/
      platform/            infraestrutura compartilhada
        db.ts              Prisma (uma instância por processo)
        redis.ts           cliente de comandos + cliente de pub/sub
        errors.ts          AppError + respostas { data } / { error: { code, message } }
        ratelimit.ts       janela fixa no Redis (deixa passar se o Redis cair)
        realtime.ts        pub/sub do Redis → Server-Sent Events
      features/            regras de negócio, uma pasta por assunto
        catalogo/  pedidos/  chat/  auth/
  routes/                  páginas e endpoints (só "colam" a feature na web)
```

A regra é a mesma do backend do Elevup: **as rotas são finas**, a regra de negócio mora em
`features/`, e o que é infraestrutura (banco, Redis, erros, rate limit) mora em `platform/`.

### Onde o Redis entra

| Uso                                          | Por quê                                                           |
| -------------------------------------------- | ----------------------------------------------------------------- |
| Sessão do painel (`sessao:<id>`, 7 dias)     | logout derruba a sessão na hora; o cookie só leva um id aleatório |
| Rate limit (`ratelimit:*`)                   | login (8/15min), pedido (5/h), chat (30/min) por IP               |
| Cache do catálogo (`cache:catalogo:v1`, 60s) | a home é a página mais acessada                                   |
| Pub/sub (`pedido:<id>`, `admin`)             | chat e painel em tempo real, funciona com várias instâncias       |

### Tempo real

Mensagens são **salvas no banco primeiro** e depois publicadas no Redis. Cada aba aberta recebe
por **SSE** (`EventSource`), que reconecta sozinho. Se o Redis falhar, nada se perde: a mensagem
aparece ao recarregar.

## Rodando localmente

Pré-requisitos: Node 22.17+, Docker (para o Redis) e um banco no Neon (pode ser uma branch `dev`).

```bash
cp .env.example .env          # preencha DATABASE_URL, DIRECT_URL, ADMIN_EMAIL e ADMIN_SENHA
npm install                   # também gera o Prisma Client
npm run redis                 # Redis no Docker, porta 6379
npm run db:migrate -- --name init   # cria as tabelas e a pasta prisma/migrations (commite ela)
npm run db:seed               # modelo de exemplo + acesso da secretaria
npm run dev                   # http://localhost:5173  ·  painel em /admin
```

Scripts úteis: `npm run check` (tipos), `npm run lint`, `npm run db:studio` (ver o banco).

## Deploy no Railway

1. Crie o projeto a partir deste repositório e adicione um serviço **Redis** no mesmo projeto.
2. Variáveis do serviço do app:
   - `DATABASE_URL` (Neon, com `-pooler`) e `DIRECT_URL` (Neon, sem `-pooler`)
   - `REDIS_URL` = `${{Redis.REDIS_URL}}`
   - `ORIGIN` = o domínio público (ex.: `https://lume.up.railway.app`), usado na checagem de CSRF
3. Build: `npm run build` · Start: `npm run db:deploy && npm start`

## Adicionando um modelo novo

1. Crie `static/previews/<slug>/index.html` (+ `style.css`, imagens em `.webp`).
2. Use marcadores fáceis de trocar: `[NOME DA EMPRESA]`, `[WHATSAPP]` e a variável CSS `--cor`.
3. Cadastre o modelo no banco (no `prisma/seed.ts` por enquanto, ou pelo `npm run db:studio`).

## Marca

A logo é o rinoceronte na Antártida: os dois chifres são a ponta do iceberg, a cabeça fica
submersa e o olho é o cursor ▮ (parado, sem piscar).

- No app: `<Logo />` em `src/lib/components/Logo.svelte`
  (props: `variante="claro" | "offwhite" | "escuro"`, `tamanho` em px, `soSimbolo`)
- Arquivos em `static/brand/`:
  - fundo transparente: `lume-simbolo.svg`
  - fundo preto: `lume-simbolo-escuro.svg`, `lume-icone.svg`, `icone-{16,32,64,192,512}.png`, `apple-touch-icon.png`
  - fundo off-white (`#F4F2EC`): `lume-simbolo-offwhite.svg`, `lume-icone-offwhite.svg`,
    `icone-offwhite-{16,32,64,192,512}.png`, `apple-touch-icon-offwhite.png`
- Favicon: `static/favicon.ico` (16/32/64) e `static/favicon.svg`
- Cores: tinta `#0A0A0A`, papel `#FFFFFF`, off-white `#F4F2EC`, gelo `#CFE3EE` (no off-white `#C5DCE8`, no escuro `#2B3B45`), cursor `#D4231A`
- Fonte do nome: JetBrains Mono 800

## Próximos passos

- Upload de logo e fotos pelo chat (ex.: Cloudflare R2, como no Elevup)
- CRUD de modelos no painel (hoje é pelo seed/Studio)
- Aviso por e-mail/WhatsApp quando chega pedido novo
