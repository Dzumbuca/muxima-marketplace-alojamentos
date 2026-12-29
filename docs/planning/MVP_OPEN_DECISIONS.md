# Decisões em Aberto do MVP

## Objectivo e classificação

Este registo consolida pendências da baseline aprovada e do planeamento da Fase 2.0. Não resolve nenhuma pendência. A inclusão de uma pendência neste documento não representa uma decisão tomada.

- **Decisão do owner:** requer decisão explícita de produto, negócio ou operação pelo owner.
- **Validação externa:** confirmação jurídica, fiscal, regulatória, contratual ou de fornecedor.
- **Dependência operacional:** processo, capacidade, SLA ou responsabilidade operacional a definir.
- **Decisão técnica pendente:** proposta de arquitectura/mecanismo que ainda requer aprovação ou validação.

Os módulos usam IDs M01–M16 da `MVP_DEPENDENCY_MATRIX.md`. Os impactos indicam quais fases dependem do tema; não são estimativas de calendário.

## Taxonomia comum de prontidão

Esta taxonomia é a mesma nos quatro documentos:

- **Bloqueado:** o escopo declarado não pode passar o gate enquanto existir um bloqueio aplicável.
- **Condicionado:** pode prosseguir trabalho independente de preparação; a aceitação do escopo continua condicionada aos bloqueios identificados.
- **Pronto para iniciar:** dependências, decisões e validações do escopo declarado estão satisfeitas. Não significa autorização para implementar.

Separar sempre o estado dos motivos, usando as etiquetas `[owner]`, `[externo]`, `[operacional]`, `[técnico]` e `[módulo:Mxx]`. Este registo identifica pendências e as etiquetas que podem bloquear; a prontidão por módulo é mantida na matriz. Resolver uma pendência não torna um módulo automaticamente pronto.

## Decisões do owner resolvidas

| ID | Decisão expressa | Estado e âmbito |
|---|---|---|
| OWN-01 A | Na Fase 2.27, o owner aprovou não incluir login social no MVP. | **APROVADA.** Google, Apple, Facebook e outros fornecedores sociais ficam fora do âmbito inicial; uma evolução futura não está excluída. Não escolhe o serviço de autenticação. |
| OWN-01 B | O owner decidiu: “Uma conta pode actuar como hóspede e anfitrião.” | **APROVADA.** Uma conta pode acumular capacidades distintas; isso não concede permissões equivalentes. Papéis, grants e autorização continuam dependentes de TECH-08. |
| OWN-02 | O owner aprovou expressamente a Alternativa A — revisão conservadora — na Fase 2.24. | **APROVADA.** As sete categorias de RF-12, a revisão prévia de alterações substantivas nelas, a delimitação das cinco excepções, o processo de classificação/avaliação independente/moderação e a rastreabilidade aprovados são detalhados abaixo. OWN-09, TECH-07/08 e EXT-05 continuam dependências; esta decisão não define responsáveis, permissões ou SLA. |
| OWN-03 | O owner aprovou expressamente o modelo de limites fixos comuns da plataforma na Fase 2.24. | **APROVADA quanto ao modelo.** Padrões 14h00/11h00 na hora local do alojamento, inicialmente `Africa/Luanda`, com snapshot na reserva. Valores numéricos mínimos/máximos permanecem pendentes; inclusividade dos extremos está adiada em OWN-03. OWN-12 permanece separadamente adiada quanto ao instante exacto do check-in. |

### OWN-02 — âmbito aprovado

As sete categorias de RF-12 são:

1. Título e descrição principal.
2. Localização.
3. Capacidade e tipologia.
4. Comodidades essenciais.
5. Regras.
6. Fotografias essenciais.
7. Segurança, acessibilidade e condições.

Alterações substantivas dentro destas categorias exigem revisão prévia. As quatro excepções específicas aprovadas são alterações de preço; calendário e disponibilidade; correcções ortográficas sem mudança de sentido; e alterações administrativas sem impacto no conteúdo. A quinta excepção, para outras alterações não consideradas relevantes, aplica-se exclusivamente a alterações fora das sete categorias e não pode contornar a revisão de alterações substantivas dentro delas.

O anfitrião identifica a alteração e propõe a classificação, sem poder confirmar unilateralmente uma dispensa. A dispensa requer avaliação independente; dúvida ou discordância segue para moderação. A rastreabilidade preserva referências à versão anterior e à proposta, categorias alteradas, classificação, fundamento/evidência, decisão, responsável e resultado da revisão quando aplicável. A versão aprovada continua pública enquanto a nova versão aguarda revisão.

### OWN-03 — âmbito aprovado

A plataforma utiliza limites comuns para os horários personalizáveis. Os padrões são check-in às 14h00 e check-out às 11h00, na hora local do alojamento, inicialmente `Africa/Luanda`; horários e regras aplicáveis são guardados como snapshot na reserva. O intervalo entre check-out e check-in não constitui requisito de limpeza.

## Pendências residuais de decisões resolvidas ou adiadas

| Decisão | Pendência/adiamento | Módulos afectados | Estado e limite |
|---|---|---|---|
| OWN-02 | Critérios adicionais de classificação, novas categorias, exemplos vinculativos, responsáveis/permissões específicos, procedimentos operacionais e prazos/SLA. | M04–M05, M14–M15 | **PENDENTES.** Não ampliar as categorias ou critérios aprovados. OWN-09, TECH-07/08 e EXT-05 permanecem dependências próprias. |
| OWN-03 | Valores numéricos mínimos e máximos para os limites comuns. | M06, M07, M10 | **PENDENTES.** Não escolher valores nem aceitar cenários que dependam deles. |
| OWN-03 | Inclusividade dos extremos dos limites comuns. | M06, M07, M10 | **ADIADA** em OWN-03. Não inferir inclusividade nem criar tolerância. |

## Decisões pendentes do owner

| ID | Pendência | Módulos afectados | Impacto/gate |
|---|---|---|---|
| OWN-04 | Aprovar política de cancelamento/reembolso: janelas, consequências, faltas, força maior, casos de cancelamento pelo anfitrião e taxas não reembolsáveis. | M07, M08-G, M09–M10, M12–M13 | Bloqueia os fluxos/cálculos de cancelamento e reembolso; não bloqueia o subentregável de preço `M08-P` nem justifica defaults. |
| OWN-05 | Definir percentagens/valores, base, incidência, quem recebe e restantes condições comerciais das taxas da plataforma/comissões. | M08-P, M09, M13, M14 | Bloqueia cálculo comercial, snapshots, reconciliação e payout. |
| OWN-06 | Definir percentagens, limites, elegibilidade, acumulação, campanhas e regras comerciais dos descontos promocionais e por duração. A inclusão destas categorias no âmbito está aprovada e não está em aberto. | M08-P, M09, M13, M14 | Bloqueia o cálculo final e casos de aceitação correspondentes; não remover categorias nem inventar parâmetros. |
| OWN-07 | Definir modelo de recebimento/intermediação, entidade que recebe o pagamento e responsabilidades financeiras da plataforma. | M08-G, M09, M13 | Bloqueia contratação, arquitectura financeira e reconciliação. |
| OWN-08 | Definir calendário e condições gerais de payout, bem como apresentação de rendimentos/liquidações no painel. | M12–M13 | Bloqueia aceitação financeira completa. Regra aprovada: disputa, por si só, não suspende nem retém payout. |
| OWN-09 | Definir procedimentos e SLA de denúncias, suporte, disputas, revisão administrativa, recursos e tratamento de fraude/incidentes. | M03–M05, M11–M12, M14–M16 | Bloqueia operação de moderação/suporte; não prolonga acesso à localização nem altera conclusão/reviews/payout aprovados. |
| OWN-10 | Confirmar compromisso de acessibilidade como critério de produto, se diferente dos objectivos de qualidade descritos em RNF-04. | M01, M16 | Bloqueia o critério final de acessibilidade; não presumir um nível/certificação. |
| OWN-11 | Decidir o tratamento operacional do pagamento recebido após libertação: reembolso/crédito conforme política e suporte confirmados, nunca reabrir automaticamente a reserva. | M07, M08-G, M09, M12–M13 | Bloqueia a resolução de excepções de pagamento tardio; a proibição de confirmação automática permanece aprovada. |
| OWN-12 | RF-28 — o owner adiou expressamente a decisão sobre o instante exacto do check-in. A baseline diverge entre “antes do horário” e “até ao horário”; não há interpretação aprovada, nem tolerância adicional. Esta decisão é distinta da inclusividade dos extremos dos limites comuns em OWN-03. | M06, M07 | Mantém bloqueada a aceitação do caso-limite de M06 e dos fluxos de reserva que dependam dele nas Fases 3–4. Não escolher comportamento para o instante exacto nem criar tolerância; trabalho independente pode continuar quando separável. |
| OWN-13 | RF-44 — Relatórios administrativos: decisão expressa do owner de **ADIAR**. Os relatórios permanecem bloqueados até existir especificação aprovada. Conteúdo, destinatários, formatos, periodicidade, filtros, métricas e permissões continuam por definir. Não há autorização para implementar relatórios com base em pressupostos. Esta decisão é independente de OWN-09 e TECH-08 e não resolve essas pendências. | M15 | Bloqueia a definição e aceitação dos relatórios RF-44; não bloqueia capacidades administrativas independentes já aprovadas. Uma futura especificação e as permissões aplicáveis terão de ser aprovadas antes de desbloquear este escopo. |

## Validações jurídicas e fiscais

| ID | Validação necessária | Módulos afectados | Impacto/gate |
|---|---|---|---|
| EXT-01 | Em Angola, confirmar tipos de documentos aceitáveis, requisitos de legitimidade do anfitrião, processo de verificação e retenção legal. | M03, M05, M15, M16 | Bloqueia recolha/retensão final de documentos e go-live; nome legal/documentos continuam privados. |
| EXT-02 | Validar impostos e regras fiscais por jurisdição, taxas e obrigações de emissão/declaração. | M08-P, M09, M13 | Impostos só podem ser aplicados após validação; não existe percentagem por defeito. |
| EXT-03 | Validar entidade contratual, licença/regulação, papel de agente/intermediário, custódia/fluxo de fundos, fraude e responsabilidades aplicáveis. | M08-G, M09, M12, M13, M16 | Bloqueia pagamentos reais e modelo financeiro. |
| EXT-04 | Validar privacidade, minimização, retenção/eliminação, direitos do titular, transferências internacionais e região de dados. | M01, M03, M05, M15, M16 | Bloqueia selecção/configuração final de serviços e produção. |
| EXT-05 | Determinar requisitos de retenção para auditoria, logs, documentos e dados financeiros. | M05, M13, M15, M16 | Os registos individuais das seis operações documentais estão aprovados; prazo e campos permanecem por validar/propor. |

## Dependências de fornecedores

| ID | Dependência | Módulos afectados | Impacto/gate |
|---|---|---|---|
| SUP-01 | Validar fornecedor de pagamento para entidade/mercado: cobertura, método, contrato, taxas, moeda, sandbox/API, webhooks, idempotência, estornos, fraude, settlement e suporte. Multicaixa Express, referências, transferências e cartões são candidatos, não integrações confirmadas; Stripe/PSP internacional permanece não confirmado. | M08-G, M09, M13–M14 | Pagamentos reais apenas na Fase 5, após validação e contratação. |
| SUP-02 | Confirmar disponibilidade, documentação e cobertura do fornecedor/processo de verificação de identidade, se utilizado. | M03, M05, M15 | Nenhum fornecedor ou automatização está aprovado. |
| SUP-03 | Validar fonte de províncias/municípios e fornecedor de mapas/geocoding, incluindo cobertura, custo e privacidade, se mapa/raio for aprovado. | M06 | Pesquisa por mapa/raio é condicional; dados administrativos continuam necessários. |
| SUP-04 | Seleccionar e validar fornecedor/canais de email e limites de entrega. | M14, M16 | In-app/email são os canais do MVP; não presumir serviço contratado. |
| SUP-05 | Validar disponibilidade, região, custos, retenção, limites, Storage, jobs, backup/restore e observabilidade dos serviços candidatos, incluindo Supabase/Vercel se vierem a ser aprovados. | M01, M05, M10, M14–M16 | Stack e serviços continuam propostas, sem configuração existente. |

## Validações operacionais

| ID | Processo/capacidade a definir | Módulos afectados | Impacto/gate |
|---|---|---|---|
| OPS-01 | Processo de verificação do anfitrião, revisão, recurso, segregação e tratamento de casos incompletos. | M03–M05, M15 | Sem fluxo operacional aprovado, não aceitar verificação/publicação como pronta. |
| OPS-02 | Reconciliação manual de transferência, quando aprovada: operador financeiro autorizado, evidência de crédito real, segregação e trilho de auditoria. Comprovativo do cliente não confirma pagamento. | M08-G, M09, M13, M15 | Não avançar para transferência manual sem aprovação e processo confirmado. |
| OPS-03 | Processo de suporte, denúncias, disputas, revisão e responsabilidades. | M11–M12, M14–M16 | Pendência de operação e owner; disputa não altera regras aprovadas de conclusão, reviews ou payout. |
| OPS-04 | Operação de jobs de expiração, conclusão e publicação, incluindo retries, monitorização e recuperação. | M07, M10–M11, M14–M16 | Implementação futura exige comportamento repetível e tratamento de atraso, sem alterar regras temporais. |
| OPS-05 | Processo de resposta a fraude, chargeback, falha de pagamento, incidentes e escalonamento. | M08-G, M09, M12–M16 | Bloqueia go-live financeiro/operacional quando não houver capacidade validada. |
| OPS-06 | Definir backup/restore, RTO/RPO e continuidade antes da produção. | M01, M16 | Sem parâmetros aprovados, produção não está pronta. |
| OPS-07 | Determinar como observar acesso efectivo a documentos no Storage; a emissão de URL temporária, que deve ser auditada, não prova leitura. | M05, M15–M16 | Depende de capacidades do fornecedor ou entrega mediada; não assumir mecanismo. |

## Decisões técnicas pendentes

| ID | Proposta a decidir/validar | Módulos afectados | Impacto/gate |
|---|---|---|---|
| TECH-01 | Stack e hosting candidatos (Next.js/React/TypeScript, Supabase/PostgreSQL/Auth/Storage, Vercel, Tailwind, Vitest/Playwright), região, ambientes e CI. | M01–M16 | São propostas, não instalações ou escolhas aprovadas. |
| TECH-02 | Modelo de autorização para `property_private_locations`: negar leitura SQL directa por roles de cliente, manter RLS como defesa adicional e servir localização por operação server-side com validação actor/relação. Proposta aceite para registo documental, sujeita a validação operacional. | M03, M05–M07, M15–M16 | Não implementar nem interpretar como tabela/policy existente ou vulnerabilidade implementada. |
| TECH-03 | Mecanismo de concorrência, intervalo semiaberto, claims unificadas e eventual `btree_gist`/exclusion constraint. | M06–M07 | Proposta técnica; requer validação no ambiente real e revisão de integridade. |
| TECH-04 | Se PostGIS/consulta por raio/mapa é necessário e como representar geografia pública aproximada. | M06 | Condicionado à decisão de produto e fornecedor. |
| TECH-05 | Jobs/cron/outbox para expiração, conclusão, publicação, webhooks, notificações e chamadas externas. | M07–M14 | Mecanismos concretos e garantias do fornecedor não aprovados. |
| TECH-06 | Modelo técnico para estados separados de reserva, estadia, disputa, encerramento administrativo e liquidação; nomes/campos continuam propostas. | M07, M10–M13 | Não fundir ciclos nem inventar estados de produto. |
| TECH-07 | Esquema/campos de auditoria, retenção técnica, append-only e actor/correlação. | M05, M15–M16 | Eventos das seis operações estão aprovados; formato/campos individuais não. |
| TECH-08 | Métodos de autenticação, MFA, papéis, matriz de grants, serviço privilegiado e mecanismo de testes de autorização. | M02–M03, M15–M16 | Controlos descritos são requisitos/propostas; não são configuração existente. |
| TECH-09A | Definir mecanismo técnico de validade/versionamento das regras de preço e preservação do snapshot em conformidade com RF-31–34 e o desenho aprovado. Não decide valores nem condições comerciais. | M08-P, M07, M13 | Decisão técnica pendente; sem versão/snapshot validável, o gate de preço permanece bloqueado. |
| TECH-09B | Definir matriz de browsers/dispositivos suportados para verificar RNF-06, após aprovação da stack. Não amplia os requisitos de compatibilidade da baseline. | M01, M06, M16 | Decisão técnica pendente; não escolher suporte por suposição. |

## Fora do âmbito actual do MVP

| ID | Possibilidade futura | Módulos potencialmente afectados | Tratamento |
|---|---|---|---|
| FUT-01 | Suporte a moedas além de AOA. | M08-P, M08-G, M13 | Não é requisito/gate do MVP actual. A expansão exige decisão explícita posterior do owner e não altera as regras aprovadas de AOA. |

## Regra de gestão

1. Resolver uma pendência apenas com decisão/validação registada pela autoridade competente.
2. Actualizar módulos afectados e respectivos gates sem reescrever regras já aprovadas.
3. Se uma dependência permanecer aberta, manter o módulo bloqueado ou limitar explicitamente o escopo dependente; não marcar como pronto por conveniência.
4. Este registo não define owner nominal, prazo, preço, fornecedor ou solução não fornecida pela baseline.
