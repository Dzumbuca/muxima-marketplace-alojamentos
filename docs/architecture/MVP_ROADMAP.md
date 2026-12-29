# Roadmap do MVP

## Regras de passagem

Cada fase exige revisão e aprovação antes da seguinte. As pastas indicadas são módulos previstos, não ficheiros existentes. Não criar projectos, serviços, migrations nem credenciais até haver autorização explícita.

## Fase 0 — Fecho de decisões e fundações

- **Objectivo:** aprovar domínio, ambiente, fornecedores e regras operacionais antes de código.
- **Dependências:** revisão e aprovação dos oito documentos; confirmar owner de produto, escopo e decisões externas pendentes. Repositório dedicado criado nesta fase.
- **Módulos previstos:** `docs/architecture/`, decisão de ambientes, CI e estratégia de dados.
- **Aceitação:** papéis, geografia/precisão, moeda/rounding, zonas horárias, estados e prazos de reserva, regras de estadia, preços (incluindo âmbito de descontos promocionais e por duração, com condições comerciais ainda pendentes), reviews/respostas, notificações, pagamentos, cancelamentos, privacidade e região documentados.
- **Testes/revisões:** revisão de arquitectura, threat model e revisão financeira/jurídica.
- **Riscos:** decisões comerciais ou legais em falta; não avançar com defaults não aprovados.
- **Aprovação:** owner do produto aprova escopo e decisões pendentes aceites.

## Fase 1 — Base de aplicação e identidade

- **Objectivo:** criar aplicação, ambientes isolados e identidade sem operação financeira.
- **Dependências:** Fase 0; repositório e fornecedor Supabase aprovados.
- **Módulos previstos:** `src/app/`, `src/lib/auth/`, `src/lib/supabase/`, `supabase/migrations/`, `.github/workflows/`, testes.
- **Aceitação:** registo, login, logout, recuperação e perfil; local/staging separados; segredo ausente do bundle.
- **Testes:** Vitest de validação e domínio; Playwright auth; testes RLS anon/autenticado/owner/admin em base isolada.
- **Riscos:** configuração OAuth prematura, grants excessivos ou uso acidental de Production.
- **Aprovação:** build/typecheck/CI e matriz RLS aprovados em staging.

## Fase 2 — Perfil anfitrião, verificação e anúncios

- **Objectivo:** criar, submeter, moderar e publicar alojamentos e imagens.
- **Dependências:** identidade e papéis; política de conteúdo; validação jurídica de documentação e retenção.
- **Módulos previstos:** `src/app/host/`, `src/app/admin/listings/`, `src/lib/properties/`, versões de anúncio, Storage e policies.
- **Aceitação:** proprietário só altera os seus anúncios; público lê versão aprovada; alteração relevante mantém a última versão visível; excepções aprovadas à revisão prévia são preço, calendário/disponibilidade, correcção ortográfica sem mudança de sentido, alteração administrativa sem impacto no conteúdo e outras alterações não consideradas relevantes (com critérios ainda por definir); endereço exacto não é público; hóspede autorizado perde acesso exacto no cancelamento e no instante de check-out previsto guardado na reserva; nome legal e documentos de verificação são privados e distintos do nome público.
- **Testes:** autorização cross-host, versões e aprovação, precisão de endereço por actor antes/depois do instante de check-out previsto e após cancelamento, inclusive antes da transição para `completed`; verificar que clientes/API pública não acedem directamente a `property_private_locations` e que APIs públicas só devolvem localização aproximada. Upload MIME/tamanho/permissão e registo das seis operações aprovadas sobre documentos de identidade. Os controlos de acesso à localização privada são proposta de arquitectura, não implementação existente; campos de eventos são proposta técnica e retenção continua sujeita a validação jurídica.
- **Riscos:** documentos pessoais expostos, revisão atrasada ou dados geográficos inconsistentes.
- **Aprovação:** revisão de conteúdo, segurança Storage e fluxo de aprovação.

## Fase 3 — Pesquisa, disponibilidade e preço (M06; M08-P)

- **Objectivo:** pesquisa por localização, datas, hóspedes, preço e comodidades; preparar preço, discriminação e snapshot (`M08-P`) antes do fluxo de reserva.
- **Dependências:** M04–M05; fonte administrativa de províncias/municípios; decisão sobre mapa/PostGIS. `M08-P` depende das regras de preço do anúncio, de decisões comerciais aprovadas, de validações fiscais aplicáveis e da definição técnica de validade/versionamento. A sua posição nesta fase não significa prontidão para execução.
- **Módulos previstos:** `src/app/search/`, `src/app/properties/[id]/`, `src/lib/search/`, índices e consultas; preço e snapshot (`M08-P`).
- **Aceitação:** pesquisa paginada; filtros combináveis; localização pública aproximada; datas locais e regras de estadia aplicadas. `M08-P` só passa o gate quando os parâmetros aplicáveis estiverem aprovados/validados; preço discriminado, arredondamento `HALF_UP` por componente em AOA e snapshot seguem as regras aprovadas, sem valores por defeito.
- **Testes:** filtros, limites de datas, reserva no próprio dia, zona horária, raio geográfico se aprovado e performance em dados de teste; cálculo, discriminação, arredondamento e snapshot de `M08-P` apenas com regras e parâmetros aprovados.
- **Riscos:** geocodificação imprecisa, dependência/custos de mapas e consultas lentas.
- **Aprovação:** resultados e precisão de localização aceites pelo produto.

## Fase 4 — Reserva, calendário e avaliações

- **Objectivo:** reserva instantânea, holds, cancelamento, conclusão e avaliação sem dupla ocupação.
- **Dependências:** máquina de estados e políticas de cancelamento; constraint/ocupação; processo de expiração.
- **Módulos previstos:** `src/lib/bookings/`, endpoint/RPC transaccional, job de expiração/conclusão, calendário e reviews.
- **Aceitação:** hold 15 minutos e tolerância máxima 5 minutos com prova; no ambiente de testes, confirmação exercitada por simulador isolado; o simulador não valida pagamentos reais nem pode ser usado em produção. Expiração/libertação idempotente; conclusão automática após check-out, independente de disputa; avaliações publicadas automaticamente segundo a regra dos 14 dias, com moderação posterior; respostas públicas publicadas automaticamente e moderadas posteriormente.
- **Testes:** pedidos simultâneos e bloqueios host; corrida expiração/pagamento; pagamento tardio; cancelamentos, conclusão apesar de disputa aberta, publicação automática de reviews antes do limite quando ambas submetem e no limite de 14 dias, moderação posterior sem bloqueio silencioso; respostas públicas automáticas, uma por avaliação e moderadas posteriormente; e transições inválidas. Resultados simulados identificados como teste, nunca como confirmação financeira real.
- **Riscos:** job atrasado, deadlocks, estados incoerentes ou política de cancelamento incompleta.
- **Aprovação:** testes de concorrência, recuperação e política aprovados.

## Fase 5 — Pagamentos reais e reconciliação financeira (M08-G, M09, M13)

- **Objectivo:** integrar pagamentos reais apenas por métodos contratados e suportados, e executar a reconciliação financeira aplicável. O cálculo e snapshot de preço pertencem a `M08-P` na Fase 3; o simulador da Fase 4 é exclusivamente de teste e não constitui integração real.
- **Dependências:** validação jurídica/comercial, credenciais sandbox, modelo financeiro, regras comerciais de descontos aprovadas e taxes/refunds validados.
- **Módulos previstos:** `src/lib/payments/providers/`, `src/app/api/webhooks/`, razão, reconciliação e painel financeiro (`M08-G`, M09, M13).
- **Aceitação:** `M08-P` aceite como pré-condição; fornecedor real validado/contratado; webhook real assinado/idempotente; ledger balanceado; reembolso e payout reconciliáveis conforme decisões aprovadas; sem confirmação por comprovativo ou simulador em produção. Pagamentos reais dependem das validações comerciais, fiscais, jurídicas, contratuais e técnicas aplicáveis.
- **Testes:** assinatura inválida, repetição, fora de ordem, atraso/timeout, reembolso, pagamento tardio e reconciliação manual, após aprovação das condições e fornecedor aplicáveis.
- **Riscos:** fornecedor sem API/sandbox, settlement indisponível, chargeback, fraude e obrigações regulatórias.
- **Aprovação:** parceiro contratado, revisão jurídica/financeira e evidência de testes end-to-end.

## Fase 6 — Notificações, administração e piloto

- **Objectivo:** completar operação do marketplace e lançar piloto controlado.
- **Dependências:** reservas, integração real de pagamentos da Fase 5, suporte e moderação aprovados. Sem fornecedor validado/contratado, não declarar o piloto como operando pagamentos reais.
- **Módulos previstos:** `src/app/guest/`, `src/app/host/`, `src/app/admin/`, outbox in-app/email, denúncias e auditoria.
- **Aceitação:** eventos críticos notificados por in-app/email, incluindo avaliações e respectivas respostas públicas; retries não revertem operações; avaliações elegíveis; denúncias resolvidas; acções administrativas e as seis operações aprovadas sobre documentos de identidade auditadas; resultados e evidências da reconciliação financeira de M13, exclusivamente, sem incluir relatórios administrativos RF-44. Os relatórios RF-44 permanecem bloqueados por OWN-13 até existir especificação aprovada e nova decisão expressa do owner. Campos técnicos do evento permanecem proposta e retenção depende de validação jurídica.
- **Testes:** Playwright dos fluxos, acessibilidade, retries/outbox, RLS, backup/restore e testes de incidente.
- **Riscos:** abuso, suporte insuficiente, falhas de email/reconciliação e exposição de dados pessoais.
- **Aprovação:** checklist de go-live, owner, suporte, rollback e monitorização aprovados.

## Depois do MVP

SMS/push, expansão internacional, moedas adicionais, regras fiscais locais, app móvel, gestão profissional de canais, recomendações, optimização de preços e expansão multi-região só após evidência operacional e avaliação de custo/risco.
