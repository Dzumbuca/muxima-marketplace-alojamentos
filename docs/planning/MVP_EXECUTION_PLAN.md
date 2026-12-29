# Plano de Execução do MVP

## Estado e autoridade

Este documento organiza uma proposta de execução futura com base na baseline aprovada da Fase 1.3.22 e no planeamento apresentado na Fase 2.0. Foi criado na Fase 2.1 e harmonizado na Fase 2.4. Não aprova por si só requisitos adicionais, escolhas técnicas, fornecedores ou início de implementação.

Cada fase de execução exige revisão e autorização expressa antes de avançar. Os nomes de módulos e entregáveis descrevem trabalho futuro, não componentes existentes.

## Objectivo e âmbito

Planear, de forma sequencial e verificável, o MVP do marketplace de alojamentos inicialmente orientado para Angola: identidade, anfitriões, anúncios, pesquisa, disponibilidade, reservas, pagamentos, estadias, avaliações, disputas, finanças, notificações, administração e controlos transversais.

O âmbito inclui os requisitos funcionais e não funcionais identificados em `FUNCTIONAL_REQUIREMENTS.md`, sem transformar propostas técnicas em decisões aprovadas. A Fase 2.4 harmoniza apenas documentação de planeamento.

### Fora do âmbito deste plano

- Implementar qualquer módulo ou funcionalidade.
- Criar aplicação, código, migrations, tabelas, policies RLS, projectos ou credenciais.
- Configurar Supabase, Vercel, CI, armazenamento, mapas ou fornecedores.
- Contratar ou integrar métodos de pagamento, verificação, mapas ou mensagens.
- Resolver decisões comerciais, jurídicas, fiscais ou operacionais pendentes.
- Criar commits, branches ou remotos.

## Classificação das afirmações

- **Decisão do owner aprovada:** regra expressamente confirmada; preservar sem a alargar.
- **Proposta técnica:** desenho ou mecanismo sugerido; não é implementação nem decisão aprovada.
- **Pendente do owner:** requer decisão comercial, funcional ou de produto.
- **Validação externa necessária:** depende de confirmação jurídica, fiscal, regulatória ou de fornecedor.
- **Dependência operacional:** exige processo, capacidade ou responsável operacional definido.

Nos requisitos compostos, a classificação aplica-se ao fragmento referido, não a todos os detalhes técnicos associados.

## Taxonomia comum de prontidão

Esta taxonomia aplica-se aos módulos, fases e gates nos quatro documentos:

- **Bloqueado:** o escopo declarado não pode passar o gate enquanto existir um bloqueio aplicável.
- **Condicionado:** pode prosseguir trabalho independente de preparação; a aceitação do escopo continua condicionada aos bloqueios identificados.
- **Pronto para iniciar:** dependências, decisões e validações do escopo declarado estão satisfeitas. Não significa autorização para implementar.

Separar sempre o estado dos motivos, usando as etiquetas `[owner]`, `[externo]`, `[operacional]`, `[técnico]` e `[módulo:Mxx]`. A matriz é a referência de prontidão por módulo; este plano regista a prontidão dos gates de fase.

## Premissas arquitecturais e de produto

1. A baseline de oito documentos é a fonte de verdade. Os hashes SHA-256 registados no planeamento da Fase 2.0 foram comparados com o snapshot inicial desta fase e coincidem.
2. PostgreSQL/Supabase, Next.js/TypeScript, Tailwind, Vercel, Vitest, Playwright, PostGIS e mecanismos concretos de autorização, jobs, outbox e auditoria são propostas, condicionadas às decisões e validações aplicáveis. Nenhum serviço está configurado por esta documentação.
3. Reserva instantânea: `pending_payment` cria hold normal de 15 minutos. Até cinco minutos adicionais só com prova de início do pagamento no período inicial; a tolerância exige revalidar pagamento e disponibilidade e não confirma a reserva.
4. Holds libertados expiram. Pagamento tardio após libertação vai para reconciliação e eventual reembolso/crédito conforme decisão e processo validados; nunca reabre a reserva automaticamente.
5. A estratégia de pagamentos aprovada é simulador exclusivamente de testes na Fase 4 e pagamentos reais na Fase 5, após validação e contratação de fornecedor. O simulador não é confirmação financeira real nem pode operar em produção.
6. Estadia inicial: mínimo uma noite, máximo 30, antecedência máxima de 12 meses; reserva no próprio dia se houver disponibilidade; sem antecedência mínima por defeito, podendo o anfitrião aumentá-la. A baseline diverge entre “antes do horário” e “até ao horário” no instante exacto do check-in; OWN-12 regista a decisão do owner de adiar, sem interpretação aprovada nem tolerância adicional. Horário padrão local 14:00/11:00, personalizável dentro de limites gerais ainda pendentes.
7. AOA é armazenado em unidades inteiras de Kwanza; cálculo decimal, arredondamento `HALF_UP` de cada componente à unidade e soma dos valores já arredondados. Snapshot impede recálculo retroactivo de reserva confirmada.
8. Localização pública é aproximada. A morada exacta é servida apenas a actores autorizados; para o hóspede, o acesso termina no cancelamento ou no instante de check-out previsto guardado na reserva, independentemente do check-out efectivo, estado `completed`, disputa ou atraso operacional.
9. Anúncio novo exige aprovação. Alterações relevantes mantêm pública a última versão aprovada. As excepções aprovadas à revisão prévia são preço, calendário/disponibilidade, correcção ortográfica sem mudança de sentido, alteração administrativa sem impacto no conteúdo e outras alterações não consideradas relevantes; os critérios desta última categoria e a taxonomia detalhada continuam pendentes.
10. Descontos promocionais e por duração fazem parte dos requisitos aprovados. Percentagens, limites, elegibilidade, acumulação, condições comerciais e regras específicas permanecem pendentes.
11. Disputas seguem ciclo independente de conclusão da reserva e de avaliações. A existência de disputa, por si só, não suspende nem retém payout. Calendário e restantes condições gerais de payout permanecem pendentes.
12. Avaliações: até 14 dias após check-out; publicação automática quando ambas as partes submetem ou termina o prazo, o que ocorrer primeiro; o fluxo normal mantém-se durante disputas; moderação posterior não suspende silenciosamente a publicação. Cada avaliação permite uma resposta pública do destinatário, publicada automaticamente e moderada posteriormente.
13. Notificações MVP: in-app e email. SMS e push ficam fora do MVP; falha de email não reverte reserva nem pagamento.
14. Nome legal e documentos de verificação são privados e distintos do nome público. Está aprovado registar individualmente visualização, download, emissão de URL temporária, tentativa de acesso não autorizado, substituição e eliminação autorizada de documentos de identidade. Campos técnicos e retenção continuam pendentes/propostos.

## Sequência proposta de execução futura

As fases abaixo são gates de planeamento, não autorização para as executar. Não se atribuem datas ou estimativas.

### Fase 0 — Fecho de decisões e fundações

- **Prontidão do gate:** Condicionado — [owner] [externo] [técnico].
- **Objectivo:** resolver ou delimitar decisões e validações necessárias antes de comprometer desenho e ambientes.
- **Âmbito:** aprovar escolhas técnicas propostas; clarificar papéis, regras de anúncios, preços/descontos, cancelamentos, payout, privacidade, região e fornecedores conforme os módulos seguintes.
- **Dependências:** revisão da baseline e identificação dos decisores/validadores.
- **Entregáveis futuros:** decisões registadas; arquitectura e limites aprovados; critérios legais, fiscais e operacionais identificados.
- **Critério de passagem:** owner aprova o âmbito e as decisões necessárias à fase seguinte; dependências externas são confirmadas ou explicitamente mantidas fora dessa fase.
- **Testes/revisões:** revisão de arquitectura, threat model e revisão financeira/jurídica, quando aplicável.
- **Riscos/bloqueios:** não usar defaults comerciais, jurídicos ou de fornecedor para contornar pendências.

### Fase 1 — Base de aplicação e identidade (M01–M02)

- **Prontidão do gate:** Bloqueado — [técnico] [externo] [owner].
- **Objectivo:** estabelecer fundação técnica e identidade sem operação financeira.
- **Dependências:** Fase 0; aprovação da stack, ambientes e fornecedor de identidade.
- **Entregáveis futuros:** aplicação e ambientes isolados; autenticação, perfil e autorização dentro do âmbito aprovado; pipeline de validação.
- **Critério de passagem:** build, tipos e CI aprovados; segregação de ambientes e matriz de autorização validadas em ambiente não produtivo.
- **Testes:** fluxos de autenticação, sessão, recuperação e acesso anónimo/autenticado/owner/admin conforme papéis aprovados.
- **Riscos/bloqueios:** OAuth, Supabase e configuração de produção não são presumidos nem autorizados por este plano.

### Fase 2 — Perfil anfitrião, verificação, anúncios, fotografias e fundação mínima M15-F (M03–M05; M15-F)

- **Prontidão do gate:** Bloqueado — [módulo:M02] [owner] [externo] [operacional].
- **Objectivo:** gerir verificação, submissão, moderação, versões e armazenamento.
- **Dependências:** Fase 1; decisões de classificação de alterações; validação jurídica de documentos e retenção; fornecedor/processo de armazenamento aprovado.
- **Entregáveis futuros:** fluxos de perfil/verificação; versões de anúncios; revisão; imagens e documentos em áreas apropriadas; registos das operações documentais aprovadas; fundação mínima de papéis/moderação/auditoria necessária para M11 (`M15-F`).
- **Critério de passagem:** owner aprova regras funcionais pendentes; segurança confirma ownership, publicação da versão aprovada, privacidade documental e trilho de auditoria. `M15-F` só passa o seu gate próprio após cumprir os critérios de aceitação em `MVP_ACCEPTANCE_CRITERIA.md`; permanece bloqueado enquanto identidade/grants, acções e procedimento de moderação ou requisitos de auditoria aplicáveis estiverem por aprovar/validar. A fundação fica limitada ao suporte necessário para M11 e não representa a conclusão de M15.
- **Testes:** acesso cross-host; versão pendente; moderação; permissões de armazenamento; seis operações aprovadas sobre documentos.
- **Riscos/bloqueios:** exposição de dados pessoais, documentos ou imagens não aprovadas; tipos documentais e retenção dependem de validação externa.

### Fase 3 — Pesquisa, localização, disponibilidade e preço (M06; M08-P)

- **Prontidão do gate:** Bloqueado — [módulo:M04] [módulo:M05] [owner] [externo] [técnico].
- **Objectivo:** pesquisar por localização, datas, hóspedes, preço e comodidades, respeitando a precisão de localização aprovada.
- **Dependências:** M04–M05; fonte geográfica; escolha opcional de mapas/PostGIS; validação operacional do acesso privado à localização exacta. `M08-P` depende das regras de preço do anúncio e das decisões/validações comerciais aplicáveis.
- **Entregáveis futuros:** pesquisa paginada, filtros e detalhe com localização aproximada; regra de acesso exacto servida no servidor, se a arquitectura for aprovada; preço e snapshot (`M08-P`) antes do fluxo de reserva.
- **Critério de passagem:** pesquisa e precisão de localização aceites pelo owner; testes de datas, fuso e autorização aprovados. `M08-P` só passa quando os parâmetros de preço aplicáveis estiverem aprovados/validados; não usar valores por defeito. O caso-limite de RF-28 no instante exacto do check-in não pode ser aceite enquanto OWN-12 estiver pendente.
- **Testes:** filtros, capacidade, estadia, reserva no próprio dia e autorização por actor antes/depois do instante previsto e do cancelamento. Não inferir o comportamento no instante exacto do check-in: o caso e a evidência correspondente ficam bloqueados até decisão expressa do owner.
- **Riscos/bloqueios:** geocodificação, cobertura/custo de mapas, fonte oficial de divisões administrativas e validação operacional.

### Fase 4 — Reserva, estadia, avaliações e simulador de pagamentos (M07, M10–M11; M08-G em teste)

- **Prontidão do gate:** Bloqueado — [módulo:M06] [módulo:M08-P] [módulo:M15-F] [owner].
- **Objectivo:** implementar futuramente reserva instantânea, holds, concorrência, expiração, conclusão, avaliações e fluxos de teste.
- **Dependências:** M06, `M08-P` e fundação `M15-F`; regras de reserva aprovadas; política de cancelamento para aceitar os fluxos de cancelamento; modelo transaccional aprovado.
- **Entregáveis futuros:** operações de reserva/calendário; processo de expiração/conclusão; avaliações e respostas; simulador de pagamento (`M08-G`) isolado apenas em testes.
- **Ordem interna:** preço/snapshot (`M08-P`) precede M07; simulador de pagamento é exercitado depois do fluxo de reserva. RF-26/27 permanecem bloqueados até decisão da política; isso não cria dependência de M07 à implementação de M09.
- **Critério de passagem:** concorrência, idempotência, falhas e recuperação aprovadas; M11 só passa após aceitação de `M15-F` e de M10; simulador comprovadamente incapaz de confirmar pagamentos reais em produção. Usar o simulador em Fase 4 não constitui aceitação integral de `M08-G`; o seu gate completo pertence à Fase 5. A aceitação do fluxo de reservas dependente do caso-limite de RF-28 permanece bloqueada até resolução de OWN-12.
- **Testes:** pedidos simultâneos, bloqueios do anfitrião, corrida pagamento/expiração, pagamento tardio, transições inválidas, avaliações e respostas no prazo. A interacção com disputas é aceite no gate M12, sem suspender conclusão ou fluxo normal de avaliações.
- **Riscos/bloqueios:** job atrasado, deadlocks e regras de cancelamento/disputa incompletas. Resultado simulado nunca equivale a pagamento real.

### Fase 5 — Pagamentos reais, cancelamentos e finanças (M08-G, M09, M13)

- **Prontidão do gate:** Bloqueado — [módulo:M07] [owner] [externo] [operacional].
- **Objectivo:** integrar pagamentos reais e processar cancelamentos/finanças apenas com regras e fornecedor confirmados.
- **Dependências:** Fase 4; `M08-P` aceite; decisões comerciais de taxas/descontos; validação fiscal/jurídica; entidade contratual e fornecedor contratado; sandbox/credenciais aprovados.
- **Entregáveis futuros:** integração real (`M08-G`); reconciliação, reembolsos, payout e razão financeira, conforme decisões aprovadas.
- **Critério de passagem:** revisão jurídica/financeira; fornecedor validado e contratado; testes end-to-end de cobrança, webhook, reembolso, reconciliação e payout aprovados. A aceitação integral de `M08-G` ocorre nesta fase e continua condicionada às validações e decisões aplicáveis; o simulador de Fase 4 não confirma pagamentos reais.
- **Testes:** assinatura inválida, repetição, atraso, eventos fora de ordem, arredondamento, refund, pagamento tardio e reconciliação.
- **Riscos/bloqueios:** método sem cobertura/API/sandbox/settlement, fraude, chargeback, tarifas e obrigações regulatórias.

### Fase 6 — Disputas, notificações, administração e gate transversal de segurança (M12, M14–M16)

- **Prontidão do gate:** Bloqueado — [módulo:M09] [módulo:M10] [operacional] [externo].
- **Objectivo:** completar operação, suporte, auditoria, observabilidade e preparação de piloto.
- **Dependências:** módulos de reservas e pagamentos pertinentes; gate de `M15-F` aceite para M11; capacidade administrativa de M15 pertinente às denúncias/disputas de M12 delimitada e autorizada; suporte/moderação, retenção, região, backup e recuperação definidos. M14 permanece nesta fase: preparar a capacidade genérica não exige a conclusão de todos os produtores; integrar e aceitar cada categoria depende do respectivo produtor e das pré-condições aplicáveis, sem criar um bloqueio geral de início.
- **Entregáveis futuros:** processo de disputas dentro das decisões aprovadas; capacidade administrativa aplicável a denúncias/disputas; in-app/email; integrações de auditoria por domínio; monitorização, recuperação e checklist de go-live. Isto não antecipa a conclusão de todo o escopo de M15.
- **Critério de passagem:** checklist de go-live, suporte, monitorização, rollback e aprovação do owner; sem fornecedor real, não declarar operação de pagamentos reais. M16 verifica os controlos em cada fase e fecha a evidência transversal; não é pré-condição para iniciar os restantes módulos.
- **Testes:** fluxos ponta a ponta, autorização, acessibilidade, retries/outbox, RLS proposta, backup/restore e resposta a incidentes.
- **Riscos/bloqueios:** abuso, suporte insuficiente, falhas de email/reconciliação, exposição de dados e requisitos legais não validados.

## Evidências futuras exigidas por gate

As evidências abaixo são artefactos futuros para demonstrar os critérios de passagem; não foram produzidas por este plano nem são evidência de funcionalidades existentes. Só são exigíveis quando a fase e os respectivos testes estiverem autorizados e os entregáveis implementados. Aplicam-se a regra geral de evidência e redacção de `MVP_ACCEPTANCE_CRITERIA.md`; não incluir credenciais, dados privados, tokens, URLs assinadas ou dados financeiros sensíveis.

- **Fase 0 — Decisões e fundações:** registo das decisões aprovadas; validações externas concluídas ou explicitamente adiadas; limites de escopo; aprovação formal do gate.
- **Fase 1 — Aplicação e identidade:** resultados de build, tipos e CI; validação da segregação de ambientes; evidências da matriz de autorização em ambiente não produtivo autorizado.
- **Fase 2 — Anúncios e M15-F:** aprovações aplicáveis; resultados de testes de ownership, versões e moderação; evidências de permissões de armazenamento; registos redigidos das seis operações documentais aprovadas. A evidência de M15-F deve demonstrar os seus critérios próprios de aceitação.
- **Fase 3 — Pesquisa, localização e preço:** resultados de testes de filtros, datas e fuso horário; autorização da localização por actor/estado; validação de preços e snapshots apenas com parâmetros aprovados. O caso-limite de RF-28 no instante exacto do check-in fica identificado como pendente e não pode ser declarado aceite.
- **Fase 4 — Reservas, estadias, avaliações e simulador:** resultados reproduzíveis de concorrência, holds, expiração e idempotência; falhas e recuperação; fluxos de avaliação; demonstração de que o simulador não confirma pagamentos reais nem opera em produção. O gate M11 exige aceitação de M10 e M15-F; a aceitação do fluxo de reserva dependente de RF-28 fica condicionada à resolução de OWN-12.
- **Fase 5 — Pagamentos e finanças:** evidência de validação e contratação do fornecedor, aprovações jurídicas/financeiras aplicáveis e resultados de testes de webhook, cobrança, reembolso, reconciliação e payout em ambiente autorizado.
- **Fase 6 — Operação e segurança:** evidências de autorização e monitorização; backup e restore; resposta a incidentes; rollback e suporte; aprovação formal do gate de go-live. Sem fornecedor real validado, não declarar operação de pagamentos reais.

## Dependências e gates transversais

- M01–M02 antecedem perfis, anúncios e módulos autenticados.
- M03–M05 dependem de identidade, revisão de conteúdo, armazenamento e decisões/validações documentais.
- `M15-F` depende da identidade/papéis de M02 e antecede M11; só é aceite com pré-condições e evidências próprias; auditoria específica de cada domínio integra-se com o módulo que produz o evento.
- M06 antecede reservas e depende de dados geográficos; mapa/raio é condicional. OWN-12 mantém bloqueada a aceitação do caso-limite de RF-28; trabalho independente pode continuar quando separável. `M08-P` antecede M07 e não depende da implementação de pagamentos.
- M07 depende de disponibilidade e `M08-P`; `M08-G` depende de M07. M09 depende de M07 e do subentregável de pagamentos `M08-G`, além da política aprovada.
- M10 antecede elegibilidade de M11; M11 depende de M10 e de `M15-F`. M12 depende dos módulos de reservas/disputas indicados na matriz e da capacidade administrativa pertinente de M15, sem depender da conclusão integral de M15-F ou de M15; não pode suspender conclusão nem fluxo normal de avaliações.
- M13 depende de `M08-G` e M09; a disputa, por si só, não retém payout.
- M14 é transversal e integra apenas as categorias de eventos previstas em RF-46: conta/segurança (M02), revisão de anúncios (M04), reservas (M07/M09), pagamentos/reembolsos (M08-G/M09), check-in/check-out/conclusão (M10) e avaliações/respostas públicas (M11). Suporte (M12/M15) permanece condicionado a OWN-09. Estas ligações condicionam a integração e aceitação da categoria correspondente, não o início de todo M14; não constituem bloqueios sequenciais universais M02–M13 nem autorizam novos eventos. Falha de email não reverte operações.
- M15 integra-se progressivamente aos módulos; M16 é transversal desde M01, com um gate final de evidência sem dependência circular.
- Uma dependência pendente bloqueia apenas o trabalho que dela depende; não deve ser resolvida por suposição nem escondida por um estado “pronto”.

## Regra de passagem e encerramento

Para cada gate, registar decisão do owner, validação externa, dependência operacional e proposta técnica em categorias separadas. A passagem exige evidência de aceitação da fase anterior e autorização do owner. A aprovação deste plano não aprova código, ambiente, fornecedor, migration, policy, configuração ou início de desenvolvimento.
