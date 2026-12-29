# ONDJANGO — Marketplace de alojamentos em Angola

Aplicação web (Next.js App Router + PostgreSQL + Prisma) para pesquisa, reserva e gestão de
alojamentos em Angola.

## O que é real nesta base

- **Autenticação real** no servidor: registo/login com bcrypt, sessão em cookie HttpOnly + tabela `Session`.
- **Base de dados PostgreSQL** via Prisma: utilizadores, anúncios, reservas, bloqueios de calendário,
  avaliações, favoritos e notificações.
- **Integridade de disponibilidade** no servidor: tabela unificada `CalendarClaim` com
  *exclusion constraint* GiST — dois holds/reservas/bloqueios nunca se sobrepõem no mesmo anúncio,
  mesmo com pedidos concorrentes.
- **Holds de 15 minutos** (`pending_payment`), expiração transaccional, confirmação e cancelamento.
- **Morada exacta privada**: só é devolvida pelo servidor ao anfitrião dono, à administração e ao
  hóspede com reserva confirmada e não cancelada antes do check-out previsto.
- **Pagamentos continuam simulados** (fase 4 do roadmap); a integração real (
  Multicaixa Express, referência, etc.) fica para a fase 5, após escolha/validação do fornecedor.

## Arranque local

Requisitos: Node.js 20+ e Docker Desktop (para o PostgreSQL local).

```bash
# 1. Variáveis de ambiente
cp .env.example .env

# 2. PostgreSQL local (Docker)
npm run db:up
# (se o daemon do Docker estiver parado, abra o Docker Desktop primeiro)

# 3. Dependências
npm install

# 4. Esquema, constraint de calendário e dados de demonstração
npm run db:migrate
npm run db:constraint
npm run db:seed

# 5. Desenvolvimento
npm run dev
# abre http://localhost:3000
```

### Reiniciar a base de dados

```bash
npm run db:reset   # apaga, remigra, aplica constraint e corre seed (requer db:constraint?)
```

> Nota: `db:reset` corre migrações + seed mas não aplica `prisma/sql/constraint.sql`.
> Depois de um reset execute `npm run db:constraint` novamente. Alternativa segura:

```bash
npm run db:constraint && npm run db:reset && npm run db:constraint
```

## Contas de demonstração (criadas pelo seed)

| Papel | Email | Palavra-passe |
|---|---|---|
| Hóspede | `hospede@demo.ao` | `demo123` |
| Anfitrião | `anfitriao@demo.ao` | `demo123` |
| Admin | `admin@ondjango.ao` | `demo123` |

As palavras-passe do seed são guardadas como hash bcrypt (nunca em texto simples).

## Estrutura

```
app/
  layout.tsx, page.tsx          # shell Next.js + SPA cliente
  api/                          # Route Handlers (auth, state, listings, bookings, blocks, reviews…)
prisma/
  schema.prisma                 # modelos
  sql/constraint.sql            # exclusion constraint GiST de calendário
  seed.ts                       # seed a partir de src/data/seed.ts
src/
  App.tsx, components/, lib/    # UI e lógica de cliente (store ligada à API)
  lib/server/                   # prisma, auth/sessão, serialização, claims
  lib/pricing.ts, dates.ts      # regras de preço/datas partilhadas cliente+servidor
docker-compose.yml              # PostgreSQL 16 local
```

## Autoria

**Black Machine** <116567369+Bl4ck-Machine@users.noreply.github.com>

© 2026 Black Machine. Todos os direitos reservados.

## Pagamentos (adaptador + webhook)

O pagamento usa um **adaptador** (`src/lib/server/payments/`) para desacoplar o fluxo de negócio
do fornecedor. O provider é escolhido por `PAYMENT_PROVIDER` (default `simulated`).

- `createPayment` — gera identificadores do fornecedor (simulado devolve `MUX-…`).
- `webhook` — rota `POST /api/payments/webhook` valida a assinatura, deduplica por
  `(provider, eventId)` e confirma a reserva apenas com prova de pagamento válida e hold activo.
- Para simular um callback do fornecedor (após `db:migrate` + `db:seed` + `dev`):

```bash
curl -X POST http://localhost:3000/api/payments/webhook \
  -H 'Content-Type: application/json' \
  -d '{"eventId":"evt-teste-1","type":"payment.succeeded","bookingId":"<id-da-reserva>","reference":"MUX-0001"}'
```

Para a Fase 5, implemente um novo adaptador (ex.: `multicaixa-express`) e registe-o em
`src/lib/server/payments/index.ts`, adicionando a validação de assinatura real no método
`verifyWebhook`. Nenhuma cobrança real é feita enquanto `PAYMENT_PROVIDER=simulated`.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Next.js em desenvolvimento |
| `npm run build` | `prisma generate` + build de produção |
| `npm run typecheck` | Verificação de tipos TypeScript |
| `npm run db:up` / `db:down` | Ligar/desligar PostgreSQL local |
| `npm run db:migrate` | Criar/aplicar migração inicial |
| `npm run db:constraint` | Aplicar exclusion constraint de calendário |
| `npm run db:seed` | Popular dados de demonstração |
| `npm run db:studio` | Prisma Studio |
