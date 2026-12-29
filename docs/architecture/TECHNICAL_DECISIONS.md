# Decisões Técnicas e Registo de Pendências

## Como ler este documento

- **Confirmado pelo owner:** regra de produto expressamente aprovada no histórico do projecto ou nesta fase; não inclui propostas técnicas nem validações externas.
- **Proposta:** escolha técnica recomendada; não configura serviço nem autoriza implementação.
- **Pendente:** exige decisão do owner ou validação externa.

## Regras confirmadas pelo owner

1. Produto: marketplace de alojamentos; Angola inicial e expansão internacional considerada.
2. Reserva instantânea: `pending_payment` após disponibilidade validada; confirma apenas com pagamento verificado/reconciliação válida.
3. Hold de 15 minutos; extensão até cinco minutos somente se houver prova de início do pagamento no período inicial. A tolerância não confirma automaticamente.
4. Transições: `pending_payment -> confirmed | expired | cancelled`; `confirmed -> cancelled | completed`. Pagamento após libertação vai para reconciliação/reembolso e não reabre reserva.
5. Hóspede cancela conforme política; anfitrião apenas nos casos permitidos e com motivo; administração excepcional com motivo obrigatório e auditoria.
6. Novo anúncio requer aprovação. Alterações relevantes exigem revisão e a última versão aprovada permanece pública enquanto aguardam decisão. São excepções aprovadas à revisão prévia alterações de preço, calendário/disponibilidade, correcções ortográficas sem mudança de sentido, alterações administrativas sem impacto no conteúdo e outras alterações não consideradas relevantes. Os critérios para classificar outras alterações como não relevantes e a taxonomia detalhada das alterações relevantes continuam por definir; não inferir critérios automáticos ou categorias adicionais. Segurança/fraude pode suspender.
7. Estadia: mínimo 1 noite, máximo 30, antecedência máxima 12 meses; reserva no próprio dia até check-in; sem antecedência mínima por defeito, anfitrião pode aumentar.
8. Check-in/out padrão 14:00/11:00 local, personalizável pelo anfitrião dentro de limites gerais. Snapshot de regras/horários.
9. Componentes: noite obrigatória; limpeza fixa; extra por hóspede/noite; taxa plataforma configurável para qualquer lado; impostos jurisdicionais sem percentagem por defeito; descontos promocionais e por duração fazem parte dos requisitos aprovados. Percentagens, limites, elegibilidade, acumulação, condições comerciais e regras específicas dos descontos permanecem por definir.
10. AOA MVP: valores em unidades inteiras de Kwanza; cálculo decimal, `HALF_UP` por componente à unidade, soma depois de arredondar. Snapshot impede alteração retroactiva.
11. Processo agendado conclui a reserva após check-out previsto; reservas canceladas nunca se completam. Disputa é independente e não bloqueia a conclusão. Avaliações seguem o processo normal durante disputas, até 14 dias após check-out; publicação automática quando ambas as partes submetem ou termina o prazo, o que ocorrer primeiro; moderação posterior não suspende silenciosamente a publicação. Uma submissão por participante. Cada avaliação permite uma resposta pública do destinatário, publicada automaticamente e moderada posteriormente, nas direcções aprovadas.
12. Localização pública aproximada; morada exacta fornecida pelo servidor ao hóspede com reserva confirmada e não cancelada somente até ao instante de check-out previsto guardado na reserva, ao anfitrião dono e à administração legitimamente autorizada/auditada. O servidor revalida a autorização em cada pedido. Cancelamento e chegada ao instante previsto revogam o acesso do hóspede; não há extensão por check-out efectivo, atraso de `completed`, disputa ou processo operacional.
13. Notificações MVP in-app e email; SMS/push fora do MVP; falha de email não reverte transacção.
14. Verificação requer nome legal completo, documento válido, email/telefone verificados e legitimidade para disponibilizar imóvel; fotografia/método adicional quando necessário. Nome legal e documentos são privados e separados do nome público. O owner aprovou o registo individual de visualização, download, emissão de URL temporária, tentativa de acesso não autorizado, substituição e eliminação autorizada de documentos. Campos técnicos dos eventos não foram aprovados individualmente; tipos documentais e retenção dependem de validação jurídica.
15. Durante disputa, payout segue o processo normal; a disputa, por si só, não causa retenção. Calendário e condições gerais de liquidação permanecem pendentes.
16. Estratégia aprovada: simulador exclusivamente de testes na Fase 4; integração de pagamentos reais na Fase 5 após validação e contratação de fornecedor. O simulador não é confirmação financeira real nem pode operar em produção.

## Propostas técnicas

### T1 — Next.js App Router, React e TypeScript

Aplicação web e endpoints de integração no mesmo repositório. Server Components para leitura/renderização; Route Handlers para webhooks; serviços de domínio para lógica transaccional. Regras financeiras não ficam apenas em componentes ou Server Actions.

### T2 — Supabase PostgreSQL, Auth e Storage

Supabase como plataforma inicial proposta. Usar JWT de utilizador com RLS para acesso normal; operações privilegiadas ficam no servidor. Não introduzir NextAuth em paralelo sem decisão explícita. Nenhum projecto Supabase está escolhido/configurado por esta especificação.

### T3 — Integridade de calendário

**Proposta:** tabela unificada `property_calendar_claims` para holds, reservas confirmadas e bloqueios do anfitrião, com intervalo `[check-in, check-out)` e exclusion constraint GiST por propriedade/intervalo em claims activos. Requer validar `btree_gist`. Expirador transaccional muda claim para libertado; constraint não depende de `now()`. Pedidos e bloqueios concorrentes partilham a mesma autoridade de integridade.

### T4 — Localização

Normalizar província/município. PostGIS/GiST se pesquisa por raio/mapa fizer parte do MVP; escolher Mapbox ou Google Maps após validar cobertura, custos e privacidade. Manter coordenada exacta privada e ponto público aproximado separado. O acesso exacto do hóspede termina no instante de check-out previsto guardado na reserva e no cancelamento; aplicar a autorização no servidor em cada pedido, independentemente de check-out efectivo ou atraso de transição para `completed`. A regra temporal é aprovada; mecanismo e integração de acesso são propostas técnicas.

**Proposta de arquitectura aceite pelo owner para registo, sujeita a validação operacional:** `property_private_locations` não deve ser acessível directamente por clientes nem por APIs públicas; permissões SQL negam acesso directo às roles de cliente e RLS permanece activa como defesa adicional. Leituras passam por operações server-side específicas que revalidam identidade, papel e relação com o alojamento. Hóspede: reserva confirmada, não cancelada e anterior ao check-out previsto guardado na reserva; anfitrião: próprio alojamento; administração: papel autorizado e acesso auditável. APIs públicas fornecem apenas localização aproximada. Credenciais privilegiadas ficam no servidor e operações que possam contornar RLS validam explicitamente o actor. Esta proposta não está implementada, não cria autorização para código/SQL/policies/migrations e não afirma existir vulnerabilidade implementada.

### T5 — Pagamentos e reconciliação

Adaptadores de provider, estados internos, webhooks assinados/idempotentes, outbox idempotente para comandos externos, ledger e reconciliação. Multicaixa Express, referência, transferência e cartões são candidatos não confirmados; Stripe/qualquer PSP internacional permanece não confirmado para a entidade/jurisdição.

### T6 — Dinheiro e datas

AOA armazena unidades inteiras (`bigint`); cálculo decimal, arredondamento `HALF_UP` individual por componente e soma posterior. Proibir `float`. Outras moedas só após definir escala. Usar `date` para noites e `timestamptz` para instantes; `Africa/Luanda` inicial e zona IANA por alojamento.

### T7 — Notificações e testes

Outbox transaccional com idempotência/retries para in-app e email; SMS/push depois do MVP. Vitest para domínio e Playwright para E2E; staging separado com dados artificiais. Vercel como candidato, sujeito a região/custos/limites.

### T8 — Ciclos de reserva, estadia e disputa

**Proposta técnica:** manter separados o estado comercial da reserva, os marcos/estado da estadia, o ciclo da disputa, o encerramento administrativo do caso e a liquidação financeira. O job conclui a reserva após check-out, independentemente de disputa; a revisão encerra o caso separado. Os nomes de campos/estados são propostas de modelação, não decisões adicionais de produto.

### T9 — Auditoria de documentos de identidade

**Decisão de produto aprovada:** registar individualmente visualizações, downloads, emissão de URLs temporárias, tentativas de acesso não autorizado, substituições e eliminações autorizadas de documentos. **Proposta técnica:** definir actor/papel, recurso, operação, instante UTC, resultado, contexto/justificação e identificador de correlação como campos do evento; estes campos não foram aprovados individualmente. Não registar conteúdo documental, tokens ou URLs assinadas. A emissão de URL não prova leitura efectiva; a observabilidade do acesso ao Storage depende do fornecedor ou de entrega mediada. A retenção continua sujeita a validação jurídica.

## Pendências que bloqueiam desenho final ou lançamento

| Tema | Decisão/validação necessária |
|---|---|
| Pagamentos Angola | Fornecedor/entidade contratual, métodos suportados, API/sandbox, settlement, taxas, refunds, webhooks e requisitos regulatórios |
| Cartões internacionais | Elegibilidade da entidade e jurisdição com cada PSP; não assumir Stripe |
| Transferência manual | Processo de reconciliação, segregação de funções e SLA |
| Comissões | Percentagens/valores, base, impostos e quem recebe o pagamento |
| Descontos | Percentagens, limites, elegibilidade, acumulação, condições comerciais e regras específicas; a inclusão de descontos promocionais e por duração está aprovada |
| Cancelamentos e disputas | Janelas e montantes de reembolso, faltas, casos de cancelamento pelo anfitrião, força maior; SLA e procedimentos operacionais de disputa |
| Verificação | Tipos documentais aceites, processo de validação, recurso e retenção documental legal |
| Fiscalidade | Impostos por jurisdição e taxas validadas |
| Geografia/mapas | Fonte administrativa oficial, geocoding, fornecedor e custos |
| Privacidade/legal | Leis aplicáveis, consentimento, retenção, direitos do titular e transferências internacionais |
| Operação | Prazos/SLA de suporte e disputas, fraude, chargebacks, calendário e restantes condições gerais de payout, reconciliação e incident response |
| Hosting | Região, residência de dados, backups, RTO/RPO e limites dos serviços |

## Implementação não autorizada

Criar aplicação Next.js; escolher/configurar projecto Supabase; habilitar extensão; escrever SQL/migrations/policies; configurar OAuth, mapas, pagamentos, Vercel, observabilidade ou CI; criar credenciais; fazer deploy. Cada item exige autorização e revisão própria.
