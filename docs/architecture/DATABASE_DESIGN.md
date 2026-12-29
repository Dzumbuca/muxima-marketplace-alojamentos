# Desenho da Base de Dados

## Princípios

PostgreSQL relacional é a fonte de verdade. UUIDs para identificadores públicos; timestamps de sistema em `timestamptz`; datas de estadia em `date`; chaves estrangeiras explícitas; `CHECK`, `NOT NULL` e unicidade para invariantes. Dados pessoais e financeiros não devem ser incluídos em JSON de conveniência quando exigem controlo de acesso ou reconciliação.

Nomes abaixo são propostas de domínio, não migrations executadas. `auth.users` pertence ao Supabase Auth; tabelas de negócio ficam num esquema de aplicação com grants mínimos.

## Identidade e autorização

- **`profiles`**: `id uuid PK REFERENCES auth.users(id)`, nome público, telefone normalizado, locale, estado, `created_at`, `updated_at`. O nome público é distinto do nome legal completo; não expor nome legal, email ou documentos em vistas públicas.
- **`user_roles`**: `(user_id, role)` com FK para `profiles`; roles de plataforma como `moderator`, `finance_admin`, `platform_admin`, atribuidor, datas e estado. Não permitir auto-elevação.
- **`host_verifications`**: utilizador, nome legal completo e dados de identidade em acesso privado, estado (`pending`, `under_review`, `verified`, `rejected`, `suspended`), tipo de evidência, referência Storage privada, revisor, justificação, decisão e datas. Evidências requeridas: documento de identificação válido, telefone/email verificados e legitimidade para disponibilizar imóvel; fotografia/mecanismo de validação adicional quando necessário. O nome legal e os documentos nunca integram a projecção pública do perfil. Tipos documentais e retenção exacta pendentes de validação jurídica.

Hóspede/anfitrião são capacidades de um perfil, não um enum mutuamente exclusivo. A autorização de admin deve consultar fonte protegida, nunca metadata controlada pelo utilizador.

## Localização e alojamentos

- **`provinces`**: código estável e nome localizado.
- **`municipalities`**: código e nome; FK à província; unicidade adequada ao código oficial.
- **`properties`**: `id`, `host_id FK`, título, descrição, tipo, capacidade, quartos/camas/casas de banho quando necessários, município, referências separadas à localização privada e à localização pública aproximada, zona IANA, estado de publicação/moderação, timestamps. A localização pública é uma projecção deliberada e não uma transformação client-side da morada exacta.
- **`property_versions`**: propriedade, número de versão, payload submetido, autor, estado de revisão, revisor, motivo, timestamps. Público lê exclusivamente a última versão aprovada; edição material pendente não substitui a versão publicada.
- **`property_private_locations`**: uma localização exacta por propriedade, morada completa e coordenadas exactas, sem leitura pública nem acesso directo por clientes; acesso server-side ao anfitrião dono, à administração legitimamente autorizada/auditada e ao hóspede com reserva confirmada, não cancelada e antes do instante de check-out previsto guardado na reserva. O servidor revalida a autorização em cada pedido. Cancelamento e chegada a esse instante revogam imediatamente o acesso do hóspede, sem extensão por disputa ou processo operacional. A autorização não depende de check-out efectivo nem do estado `bookings.status` ou do atraso do job de conclusão.
- **`property_stay_rules`**: noites mínima/máxima, antecedência máxima, antecedência mínima do anfitrião, regra same-day, horários locais de check-in/out e versão/vigência.
- **`property_photos`**: `id`, `property_id FK`, caminho do objecto Storage (não URL assinada), ordem, texto alternativo, estado de moderação.
- **`amenities`** e **`property_amenities`**: catálogo e associação muitos-para-muitos.
- **`property_rules`**: política e regras do alojamento com versão/data de vigência.
- **`cancellation_policies`**: código e regras versionadas; cada reserva guarda snapshot da regra aceite.
- **`property_pricing_rules`**: preço/noite, hóspedes incluídos, taxa de limpeza fixa, adicional por hóspede/noite e suporte a descontos promocionais e por duração, cuja inclusão no âmbito está aprovada; percentagens, limites, condições comerciais e regras específicas permanecem por definir. Valores e vigência são validados pelo servidor.
- **`tax_rules`**: jurisdição, tipo, taxa e período de vigência, apenas quando validados por finanças/jurídico.
- **`platform_fee_rules`**: configuração de taxa para hóspede/anfitrião e vigência; percentagens/valores não definidos nesta fase.

Alterações relevantes exigem revisão prévia e a última versão aprovada permanece pública enquanto aguardam decisão. São excepções aprovadas à revisão prévia alterações de preço, calendário/disponibilidade, correcções ortográficas sem mudança de sentido, alterações administrativas sem impacto no conteúdo e outras alterações não consideradas relevantes. Os critérios para classificar futuras alterações como não relevantes permanecem por definir; não inferir critérios automáticos ou categorias adicionais. A lista detalhada de categorias de alterações relevantes em RF-12 continua sujeita a decisão do owner. Administração pode suspender anúncio por segurança, fraude ou incumprimento grave.

**Proposta de arquitectura aceite para registo, sujeita a validação operacional — acesso a `property_private_locations`:** revogar permissões SQL directas às roles de cliente e manter RLS activa como defesa adicional; não expor a tabela por APIs públicas. Leituras passam por operações server-side específicas que validam actor e relação com o recurso em cada pedido. Hóspede: reserva confirmada, não cancelada e antes do check-out previsto guardado na reserva. Anfitrião: apenas o próprio alojamento. Administração: papel autorizado e acesso auditável. APIs públicas devolvem apenas localização aproximada. Credenciais privilegiadas permanecem no servidor e qualquer operação que possa contornar RLS valida explicitamente o actor. Esta descrição é proposta, não implementação, migration, policy criada ou afirmação de vulnerabilidade implementada.

Índices: B-tree em estado, anfitrião, município e preço; índices em FKs e colunas de filtros. Se pesquisa geográfica por distância for aprovada, `geography(Point,4326)` + GiST. Normalizar província/município; não depender apenas de `address_json`.

## Disponibilidade e reservas

- **`property_calendar_claims`**: `property_id`, intervalo `stay_range`, tipo (`payment_hold`, `confirmed_booking`, `host_block`), estado (`active`, `released`), `booking_id`/`block_id` (exactamente um proprietário), `hold_expires_at`, prova validada de início de pagamento e timestamps. Uma exclusion constraint GiST única impede sobreposição entre claims activas da mesma propriedade, incluindo bloqueios do anfitrião.
- **`availability_blocks`**: alojamento, intervalo, origem (anfitrião/manutenção), actor, estado e referência à claim de calendário.
- **`bookings`**: UUID, imóvel, hóspede, `stay_range daterange`, hóspedes, estado comercial da reserva, claim de calendário, `hold_expires_at`, instante/referência validada de início de pagamento, zona IANA, horários locais de check-in/out congelados e instante de check-out previsto guardado na reserva, snapshots imutáveis da política, regras e preço, moeda, subtotal, total e timestamps. A representação/campo concreto do instante é proposta técnica. `bookings.status` não representa estado da estadia, disputa, encerramento administrativo ou liquidação financeira. Instantes operacionais derivados devem ser persistidos ou calculados de forma determinística a partir da zona e horários congelados.
- **Ciclo da estadia (proposta de modelação):** registar separadamente o estado/marcos da estadia, incluindo check-in e check-out previsto/efectivo. Estados ilustrativos como `scheduled`, `in_progress` e `checked_out` são propostas de modelação, não decisões adicionais de produto. A reserva confirmada passa a `completed` pelo processo agendado após o check-out; reserva cancelada nunca passa a concluída.
- **`booking_price_components`**: reserva, tipo de componente, base/quantidade, valor decimal calculado, valor inteiro arredondado, moeda, regra e ordem de cálculo. A soma dos valores arredondados tem de igualar o total do snapshot.
- **`booking_events`**: reserva, estado anterior/novo, actor, motivo e instante; histórico append-only para transições relevantes.

Intervalo deve ser semiaberto `[check-in, check-out)`, não vazio, com limite inferior anterior ao superior. Validar capacidade, antecedência e datas no servidor. A constraint GiST em `property_calendar_claims` usa igualdade de `property_id` e sobreposição `stay_range &&`, com predicado de claim activa; requer avaliar `btree_gist` no projecto real. Uma função transaccional cria/actualiza booking e claim juntos. Holds, reservas confirmadas e bloqueios passam pela mesma constraint para evitar corridas cruzadas.

### Holds e expiração

Hold normal: 15 minutos desde a criação. Pode haver até 5 minutos adicionais somente quando evidência do gateway demonstra que o pagamento começou dentro dos 15 minutos. Durante a tolerância a reserva continua temporariamente protegida; a confirmação continua dependente de verificação do pagamento e disponibilidade. Sem evidência/pagamento até ao fim, marcar `expired` e libertar.

Não é seguro tornar a exclusion constraint dependente de `now()`; expressões voláteis não são solução válida para excluir holds vencidos. Um processo agendado transiciona holds expirados para `expired` em transacção. O caminho de nova reserva, sob lock do alojamento, também trata holds vencidos antes de inserir. A constraint impede corridas. Se o pagamento chegar depois da libertação, criar excepção `late_payment`, exigir reconciliação e eventual reembolso; nunca confirmar automaticamente.

Transições aprovadas do estado comercial da reserva:

```text
pending_payment -> confirmed | expired | cancelled
confirmed -> cancelled | completed
```

Hóspede cancela conforme política; anfitrião só nos casos permitidos pela plataforma e com motivo; administração pode cancelar excepcionalmente com motivo obrigatório. Reserva cancelada não se completa nem permite avaliação. Um processo agendado conclui a reserva após o check-out previsto, independentemente de disputa aberta. Uma transição inválida é rejeitada no servidor/banco.

## Pagamentos e razão financeira

- **`payment_attempts`**: reserva, fornecedor (identificador interno), método, referência externa, chave idempotente, montante/moeda, estado, timestamps. Unicidade por fornecedor + referência/idempotência.
- **`payment_events`**: fornecedor, ID único do evento, estado de validação da assinatura, referência à tentativa, instante de recepção e resultado. Unicidade por fornecedor + ID do evento. Não guardar payload bruto sem necessidade; redigir PII e segredos.
- **`payment_command_outbox`**: operação (cobrança/reembolso/liquidação), recurso, chave idempotente, payload mínimo redigido, estado, tentativas, próxima tentativa, resposta/referência do fornecedor e timestamps. A transacção de negócio grava a intenção; worker executa a chamada externa e regista o resultado sem duplicar efeitos.
- **`refunds`**: pagamento/reserva, montante/moeda, motivo, estado, chave idempotente, referência externa e actor.
- **`host_payouts`**: anfitrião, reserva, montante/moeda, estado, chave idempotente, referência de liquidação e reconciliação.
- **`ledger_accounts` / `ledger_entries`**: lançamentos imutáveis, balanceados por transacção e moeda, referência de negócio e chave idempotente. Correcções por lançamento compensatório, nunca por edição silenciosa.
- **`commission_rules`**: regras versionadas com vigência; valores efectivos congelados no snapshot da reserva.

Usar `amount_units bigint` e `currency_code char(3)`; cálculos intermédios com precisão decimal, nunca `float`. AOA no MVP é armazenado em unidades inteiras de Kwanza; arredondar cada componente `HALF_UP` à unidade mais próxima antes de somar o total. Outras moedas exigem escala configurada por moeda. Guardar componente calculado, arredondado e regra aplicada no snapshot.

Cancelamento, libertação da claim e criação do pedido de reembolso/outbox são atómicos na base de dados. A chamada ao fornecedor não pode fazer parte da transacção PostgreSQL: worker idempotente executa-a e o estado de reembolso só passa a concluído após confirmação verificável ou reconciliação autorizada.

Uma disputa aberta não suspende nem retém payout por si só; aplica-se o processo normal de liquidação. O calendário e as restantes condições gerais de payout continuam por definir. Não inferir estado de payout a partir do estado da reserva ou da disputa.

Na Fase 4, um simulador exclusivamente de testes pode exercitar o fluxo de pagamento em ambiente isolado; o resultado não representa pagamento real nem pode confirmar reservas em produção. A integração de pagamentos reais pertence à Fase 5, após validação e contratação de fornecedor.

Componentes: preço/noite obrigatório; limpeza opcional fixa por reserva; hóspede extra opcional por noite/hóspede acima da quantidade incluída; taxa de plataforma configurável para hóspede, anfitrião ou ambos; impostos configuráveis por jurisdição apenas após validação; descontos promocionais e por duração fazem parte dos requisitos aprovados, mas percentagens, limites, elegibilidade, acumulação, condições comerciais e regras específicas permanecem por definir. Comissão fica separada do montante devido ao anfitrião.

Métodos locais como Multicaixa Express, referência e transferência são opções de integração, não capacidades presumidas. Se transferência manual for aprovada, o painel deve exigir reconciliação por operador autorizado com referência bancária e trilho de auditoria; comprovativo carregado não é prova de crédito.

## Avaliações, moderação e operação

- **`reviews`**: reserva, autor, tipo de submissão, `property_rating`/`host_rating` para submissão do hóspede ou `guest_rating` para anfitrião, comentários opcionais, estado/moderação, submetida/publicada, prazo e timestamps. Uma submissão por participante/reserva; elegível após conclusão da estadia e até 14 dias após check-out. O processo normal de submissão e publicação mantém-se durante disputas. A publicação ocorre automaticamente quando ambas as partes submetem ou termina o prazo, o que ocorrer primeiro; a moderação é posterior e não é condição prévia para publicar nem suspende silenciosamente a publicação prevista. Denúncias e intervenções administrativas são separadas do fluxo normal.
- **`review_responses`**: uma resposta pública por review, actor destinatário, texto, estado de moderação e timestamps; publicação automática e moderação posterior, sem pré-moderação obrigatória. Não substitui a avaliação original.
- **`reports`**: autor, tipo de alvo, motivo, descrição limitada, estado, responsável e resolução.
- **`booking_disputes`**: reserva, iniciador, motivo, estado (`open`, `under_review`, `resolved`), responsável, decisão e timestamps. O ciclo da disputa é independente da conclusão da reserva; a revisão administrativa encerra o caso da disputa, não reverte nem suspende a conclusão automática da reserva.
- **Encerramento administrativo (proposta de modelação):** registar a revisão/decisão e o encerramento do caso da disputa em campo/evento próprio, separado de `bookings.status`. Os nomes e estados concretos desse registo são proposta técnica.
- **Liquidação financeira:** `host_payouts.status`, reembolsos e lançamentos do ledger representam o ciclo financeiro, independente dos estados da reserva, estadia e disputa.
- **`notifications`**: destinatário, tipo, referência, canal in-app/email, estado de leitura/entrega e timestamps.
- **`notification_outbox`**: evento idempotente, destinatário, canal, tentativas, próxima tentativa, estado e erro redigido. SMS/push não entram no MVP.
- **`admin_audit_log`**: proposta de registo append-only para actor, acção, recurso, motivo, metadados redigidos e instante, com inserção por função controlada e sem UPDATE/DELETE por roles de aplicação. O registo individual das operações de visualização, download, emissão de URL temporária, tentativa de acesso não autorizado, substituição e eliminação autorizada de documentos de identidade está aprovado. O formato/campos concretos do evento continuam proposta técnica; emissão de URL não prova leitura efectiva. Não registar conteúdo documental, tokens ou URLs assinadas. Retenção sujeita a validação jurídica.

Avaliações permanecem elegíveis e seguem o processo normal durante disputas, após conclusão da estadia e até 14 dias após check-out. Publicar automaticamente quando ambas as partes submetem ou no termo dos 14 dias, o que ocorrer primeiro; a moderação é posterior e não suspende silenciosamente a publicação prevista. A submissão do hóspede contém ratings separados de alojamento e anfitrião; a submissão do anfitrião avalia o hóspede. Uma submissão por participante/reserva. Após publicação não editar, excepto intervenção administrativa justificada e auditada. Hóspede pode responder à avaliação do anfitrião; anfitrião responde à avaliação do hóspede, uma resposta por submissão, publicada automaticamente e moderada posteriormente.

## Integridade, índices e retenção

FKs com `ON DELETE RESTRICT` para reservas, claims de calendário, pagamentos, razão e auditoria; anonimização controlada pode substituir eliminação quando legalmente permitido. Índices para claims `(property_id, stay_range)` GiST, pesquisa geográfica se aprovada, estados/datas, FKs, `payment_events(provider, event_id)` único e chaves idempotentes. Definir retenção de documentos, eventos, logs e dados financeiros segundo obrigação legal ainda pendente.

Tabelas financeiras não devem ser expostas directamente a clientes; operações passam por RPC/serviço autorizado. Rever plano de backup, restauração e migrações antes da fase de implementação.
