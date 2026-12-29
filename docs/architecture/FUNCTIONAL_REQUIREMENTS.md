# Requisitos Funcionais e Não Funcionais

## Convenções

As classificações abaixo distinguem decisões expressamente aprovadas, requisitos de âmbito, propostas e pendências. A inclusão de um item nesta especificação não significa, por si só, que o owner aprovou todos os seus detalhes. Nos requisitos compostos, a classificação aplica-se apenas ao fragmento indicado; detalhes de implementação não herdam a aprovação da regra funcional.

Esta classificação não aprova formalmente a baseline nem substitui validações externas.

### Classificação granular

**DECISÃO DE PRODUTO APROVADA**

- **RF-02; RF-04 (OWN-01 A/B, Fase 2.27):** login social não faz parte do MVP; uma evolução futura não está excluída. Uma conta pode actuar como hóspede e anfitrião, com capacidades distintas. O serviço de autenticação, os métodos restantes, os papéis, grants e a autorização continuam pendentes de TECH-08.
- **RF-03; RF-05:** separação entre nome legal/documentos privados e nome público; requisitos de verificação do anfitrião já confirmados. Os tipos de documentos, retenção e mecanismo adicional continuam sujeitos às classificações abaixo.
- **RF-09; RF-12–RF-13 (OWN-02, Fase 2.24):** aprovação inicial e preservação da última versão aprovada enquanto alterações materiais aguardam revisão prévia. A Alternativa A e as sete categorias de RF-12 estão aprovadas. As quatro excepções específicas permanecem aprovadas; a excepção para outras alterações não relevantes aplica-se exclusivamente a alterações fora dessas sete categorias. O processo de classificação, confirmação independente, encaminhamento de dúvidas e rastreabilidade está aprovado; critérios adicionais, papéis e operação continuam dependentes conforme indicado abaixo.
- **RF-19; RF-20:** localização pública aproximada; acesso exacto apenas para actores autorizados; o acesso do hóspede termina no instante de check-out previsto guardado na reserva, com verificação server-side em cada pedido e revogação no cancelamento, sem extensão por disputa/processo operacional.
- **RF-21–RF-23; RF-25; RF-28–RF-30 (OWN-03, Fase 2.24):** regras de reserva, hold, tolerância, transições, limites de estadia e conclusão após check-out, incluindo independência da disputa. O modelo de limites comuns de check-in/out, padrões 14:00/11:00 locais e snapshot estão aprovados; valores numéricos permanecem pendentes e a inclusividade dos extremos está adiada em OWN-03. OWN-12 continua separadamente adiada quanto ao instante exacto do check-in.
- **RF-31–RF-34:** componentes de preço aprovados, incluindo descontos promocionais e por duração, apresentação antes da confirmação, AOA, arredondamento `HALF_UP` por componente e snapshot. Percentagens, limites, elegibilidade, acumulação, condições comerciais e regras específicas dos descontos, impostos e valores de taxas permanecem por definir ou sujeitos a validação.
- **RF-35; RF-36; RF-37:** não presumir métodos/fornecedores; simulador apenas em testes na Fase 4 e pagamentos reais na Fase 5; confirmação não pode depender apenas de redirect, screenshot ou comprovativo não reconciliado. Assinaturas/webhooks em RF-36 são controlos técnicos.
- **RF-38–RF-40:** elegibilidade após conclusão, prazo de 14 dias, publicação automática quando ambas as partes submetem ou termina o prazo, o que ocorrer primeiro, e continuidade do fluxo durante disputas. A moderação é posterior e não suspende silenciosamente a publicação prevista.
- **RF-41:** uma resposta pública do destinatário por avaliação, nas direcções aprovadas, com publicação automática e moderação posterior. Não foi aprovado um procedimento adicional de moderação.
- **RF-46–RF-48:** canais in-app/email, retries/idempotência conforme o âmbito aprovado, e ausência de retenção de payout causada apenas pela disputa. Calendário/condições de payout continuam pendentes.
- **RF-45:** estão aprovados os registos individuais de visualização, download, emissão de URL temporária, tentativa de acesso não autorizado, substituição e eliminação autorizada de documentos. Campos técnicos concretos do evento não foram aprovados individualmente.
- **RF-29 (OWN-03, Fase 2.24):** a plataforma usa limites comuns para a personalização de check-in/check-out. Os padrões são check-in às 14h00 e check-out às 11h00, interpretados na hora local do alojamento, inicialmente `Africa/Luanda`; horários e regras aplicáveis são guardados como snapshot na reserva. O intervalo não define requisito de limpeza.
- **RNF-03:** Português, AOA e `Africa/Luanda` para a operação inicial em Angola; mercados adicionais exigem configuração explícita.

**REQUISITO APROVADO**

- **RF-01; RF-04:** capacidades de registo/acesso e de actuar como hóspede/anfitrião, ao nível do âmbito do produto. A decisão expressa OWN-01 B (Fase 2.27) estabelece uma conta com capacidades distintas; não aprova métodos ou serviço de autenticação, papéis, grants ou permissões.
- **RF-10; RF-14–RF-16; RF-18:** capacidades de gerir anúncios/calendário, pesquisar e consultar alojamentos, ao nível de produto. Campos detalhados, mecanismos de concorrência e fornecedores não ficam automaticamente aprovados.
- **RF-42; RF-44–RF-45:** capacidades de denúncia, administração e auditoria de acções privilegiadas. Esquema de auditoria e auditoria por operação de documentos privados são tratados separadamente.
- **RF-43:** ferramentas do anfitrião para gerir anúncios e reservas. Indicadores de rendimentos/liquidações não definem nem aprovam condições de payout.

**PROPOSTA TÉCNICA**

- **RF-06; RF-07; RF-08:** estados enumerados, MFA recomendado e uso de RLS são modelos/controlos técnicos, não decisões de produto aprovadas nesta classificação.
- **RF-10–RF-11; mecanismos de RF-12; RF-14; RF-17; RF-24; RF-27; RF-36; RF-38; RF-45; RF-47:** estruturas de dados, mecanismos de classificação, locks/constraints, PostGIS, transacções/outbox, webhooks, jobs, campos de auditoria, append-only e mecanismos de retries são propostas técnicas ou detalhes de implementação. As categorias e regras de produto de OWN-02 estão aprovadas; a implementação e critérios adicionais não aprovados continuam fora dessa decisão.
- **RNF-01–RNF-02; RNF-04–RNF-06:** requisitos de segurança, integridade e operação são objectivos/recomendações de desenho; RLS, precisão transaccional, acessibilidade, observabilidade, backups, compatibilidade e internacionalização não são escolhas técnicas já aprovadas.
- **Critérios de aceitação transversais:** controlos de servidor, autorização, idempotência, concorrência e falhas são critérios técnicos propostos para validação, não prova de aprovação individual de todos os mecanismos.

**PENDENTE DE DECISÃO DO OWNER**

- **RF-13 (OWN-02):** critérios adicionais de classificação não aprovados, novas categorias, exemplos vinculativos, responsáveis/permissões específicas, procedimentos operacionais e prazos/SLA permanecem pendentes. Não ampliar as sete categorias aprovadas nem a delimitação da quinta excepção.
- **RF-26–RF-27:** janelas, consequências e casos de cancelamento/reembolso; a atomicidade/outbox de RF-27 é proposta técnica.
- **RF-29 (OWN-03):** valores numéricos mínimos e máximos para personalização dos horários permanecem pendentes; a inclusividade dos extremos está adiada em OWN-03. O modelo comum da plataforma, os horários padrão e o snapshot estão aprovados. OWN-12 continua separadamente adiada quanto ao instante exacto do check-in.
- **RF-31:** percentagens, limites, elegibilidade, acumulação, condições comerciais e regras específicas dos descontos; valores e percentagens comerciais das taxas.
- **RF-42–RF-43:** procedimentos operacionais de denúncia e detalhes de apresentação de rendimentos/liquidações.
- **RF-48:** calendário e restantes condições gerais de payout.
- **RNF-04:** confirmação do nível de compromisso de acessibilidade como critério de produto, se diferente do requisito de qualidade proposto.

**PENDENTE DE VALIDAÇÃO EXTERNA**

- **RF-05:** tipos documentais aceites, retenção e requisitos jurídicos em Angola; fornecedor/processo de verificação, se utilizado.
- **RF-17:** cobertura, custos, privacidade e fornecedor cartográfico; PostGIS permanece uma escolha técnica condicional.
- **RF-31–RF-32:** impostos e regras fiscais por jurisdição.
- **RF-35–RF-36:** entidade contratual, métodos de pagamento, fornecedor, API/sandbox, settlement e condições técnicas/regulatórias.
- **RF-45; RNF-05; RNF-07:** retenção dos registos de auditoria, região/limites de serviços, recuperação e requisitos legais de retenção, eliminação e tratamento de dados.

Nos requisitos com mais de uma classificação, as etiquetas referem-se a fragmentos distintos. Nenhuma proposta ou dependência externa deve ser interpretada como decisão aprovada.

## A. Utilizadores e acesso

- **RF-01:** permitir registo, login, logout e recuperação de acesso por email.
- **RF-02:** não disponibilizar login social no MVP. Google, Apple, Facebook e outros fornecedores sociais ficam fora do âmbito inicial; uma evolução futura não está excluída. Esta decisão não escolhe o serviço de autenticação nem define os restantes detalhes de autenticação, pendentes de TECH-08.
- **RF-03:** manter perfil público mínimo e perfil privado com dados estritamente necessários; o nome legal completo utilizado na verificação é privado e distinto do nome público.
- **RF-04:** permitir que uma única conta actue como hóspede e anfitrião, com capacidades distintas. A acumulação dessas capacidades não concede permissões equivalentes; papéis, grants e autorização continuam dependentes de TECH-08.
- **RF-05:** exigir nome legal completo, documento de identificação válido, email/telefone verificados e evidência de legitimidade do anfitrião para disponibilizar o imóvel antes da publicação. Nome legal e documentos não são expostos em perfil/API pública. Fotografia ou mecanismo adicional quando necessário. Tipos documentais e retenção pendentes de validação jurídica.
- **RF-06:** mostrar estados `pending`, `under_review`, `verified`, `rejected` e `suspended`, com motivo comunicável quando aplicável.
- **RF-07:** gerir sessões e revogação; proteger funções administrativas, com MFA recomendado.
- **RF-08:** aplicar RBAC e autorização por recurso no servidor e RLS; não permitir auto-atribuição de papéis privilegiados.

## B. Alojamentos

- **RF-09:** anfitrião cria rascunho, edita e submete anúncio para revisão; anúncio novo só fica público após aprovação.
- **RF-10:** anúncio inclui título, descrição, tipo, capacidade, endereço, município/província, localização, fotos, comodidades, regras, preço, moeda e horários.
- **RF-11:** estados distinguem rascunho, revisão, publicado, suspenso e rejeitado; guardar versões de anúncio.
- **RF-12 (OWN-02, Alternativa A aprovada):** alterações substantivas dentro destas sete categorias exigem revisão prévia: (1) título e descrição principal; (2) localização; (3) capacidade e tipologia; (4) comodidades essenciais; (5) regras; (6) fotografias essenciais; (7) segurança, acessibilidade e condições.
- **RF-13 (OWN-02):** enquanto uma nova versão aguarda revisão, manter pública a última versão aprovada. As quatro excepções específicas aprovadas são alteração de preço; calendário e disponibilidade; correcção ortográfica sem mudança de sentido; e alteração administrativa sem impacto no conteúdo. A quinta excepção — outras alterações não consideradas relevantes — aplica-se exclusivamente a alterações fora das sete categorias de RF-12 e não pode dispensar revisão de alterações substantivas dentro dessas categorias.
- **RF-12–RF-13 — classificação e registo (OWN-02):** o anfitrião identifica a alteração e propõe a classificação, mas não confirma unilateralmente uma dispensa. A dispensa exige avaliação independente; dúvidas ou discordâncias seguem para moderação. A rastreabilidade preserva referências à versão anterior e à proposta, categorias alteradas, classificação, fundamento/evidência, decisão, responsável e resultado da revisão quando aplicável. Identidades, competências e permissões continuam dependentes de OWN-09 e TECH-08; não ficam definidos procedimentos ou prazos adicionais. Segurança/fraude/incumprimento grave pode justificar suspensão temporária.
- **RF-14:** anfitrião gere calendário, bloqueios, preço e políticas; bloqueio não pode sobrescrever reserva confirmada nem hold activo.

## C. Pesquisa e detalhe

- **RF-15:** pesquisar por província, município, texto/localização, check-in, check-out, hóspedes e capacidade.
- **RF-16:** filtrar por preço, tipo, categoria e comodidades; ordenar e paginar resultados.
- **RF-17:** pesquisa por raio/mapa fica condicionada à escolha de PostGIS e fornecedor cartográfico.
- **RF-18:** detalhe apresenta fotos aprovadas, descrição, regras, comodidades, zona aproximada, avaliações públicas, calendário e preço discriminado.
- **RF-19:** visitantes e hóspedes sem reserva vêem apenas província, município e bairro/zona aproximada; nunca recebem rua, número ou coordenadas exactas.
- **RF-20:** morada/coordenadas exactas são enviadas pelo servidor somente ao anfitrião proprietário, administração legitimamente autorizada e auditada, ou hóspede de reserva `confirmed` e não cancelada, antes do instante de check-out previsto guardado na reserva. O servidor valida a autorização em cada pedido. Cancelamento e chegada ao instante previsto revogam imediatamente o acesso do hóspede, sem extensão por disputa/processo operacional; a autorização não depende de check-out efectivo nem do atraso da transição para `completed`. APIs públicas nunca expõem a localização exacta.

## D. Reservas e disponibilidade

- **RF-21:** reserva é instantânea, sem aceitação manual do anfitrião. O servidor valida anúncio, identidade, datas, hóspedes, capacidade, regras, preço e calendário.
- **RF-22:** criar estado `pending_payment` e hold normal de 15 minutos. Até cinco minutos adicionais apenas com prova verificável de início do pagamento dentro dos 15 minutos iniciais.
- **RF-23:** tolerância não confirma a reserva; pagamento e disponibilidade devem ser revalidados. Sem pagamento válido, transicionar para `expired` e libertar datas.
- **RF-24:** datas ocupadas não podem sobrepor-se entre reservas activas e bloqueios do anfitrião; usar transacção/lock e constraint PostgreSQL como autoridade final.
- **RF-25:** transições principais: `pending_payment -> confirmed | expired | cancelled`; `confirmed -> cancelled | completed`. Transições inválidas são rejeitadas.
- **RF-26:** hóspede cancela conforme política versionada aceite; anfitrião só cancela em casos permitidos pela plataforma e com motivo; administração pode cancelar excepcionalmente com motivo obrigatório e auditoria.
- **RF-27:** cancelamento, libertação de disponibilidade e criação da intenção de reembolso/outbox processam-se atomicamente na base de dados e ficam auditados; chamada ao fornecedor é assíncrona/idempotente, e reembolso só é concluído após confirmação ou reconciliação autorizada. Pagamento após expiração/libertação vai para reconciliação e eventual reembolso, não confirma automaticamente.
- **RF-28:** regra inicial: mínimo 1 noite, máximo 30 noites, antecedência máxima 12 meses; reserva no próprio dia até ao horário de check-in; sem antecedência mínima por defeito, podendo o anfitrião aumentar. A decisão sobre o instante exacto do check-in está adiada em OWN-12; não inferir inclusividade nem tolerância.
- **RF-29 (OWN-03):** a plataforma estabelece limites comuns para a personalização dos horários. Padrões: check-in às 14h00 e check-out às 11h00, na hora local do alojamento, inicialmente `Africa/Luanda`. Guardar horários e regras aplicáveis como snapshot na reserva. Valores mínimos/máximos permanecem pendentes; inclusividade dos extremos está adiada em OWN-03. OWN-12 permanece separadamente adiada quanto ao instante exacto do check-in. Este requisito não estabelece intervalo de limpeza.
- **RF-30:** um processo agendado conclui a reserva após o check-out previsto; reserva cancelada nunca se completa. Disputa aberta segue ciclo independente de revisão administrativa e não bloqueia a conclusão da reserva.

## E. Preço e pagamentos

- **RF-31:** preço suporta noite, limpeza fixa opcional, adicional por hóspede/noite acima do limite incluído, taxa de serviço configurável para hóspede/anfitrião/ambos, descontos promocionais e por duração, e impostos configuráveis por jurisdição. As categorias de desconto fazem parte dos requisitos aprovados; percentagens, limites, elegibilidade, acumulação, condições comerciais e regras específicas continuam por definir.
- **RF-32:** discriminar componentes, moeda e total antes da confirmação; impostos só são aplicados após validação jurídica, sem percentagem por defeito.
- **RF-33:** calcular com precisão decimal; no MVP AOA é armazenado em unidades inteiras de Kwanza. Arredondar cada componente `HALF_UP` à unidade de Kwanza e somar componentes já arredondados.
- **RF-34:** guardar snapshot de componentes, taxas, descontos, impostos e regra; alterações futuras não recalculam reserva confirmada. Comissão é separada do montante devido ao anfitrião.
- **RF-35:** integrar apenas métodos de pagamento contratados e confirmados para a entidade/mercado; Multicaixa Express, referência, transferência e cartões são candidatos, não capacidades presumidas.
- **RF-36:** validar assinatura e idempotência de webhooks; acompanhar tentativa, confirmação, falha, pagamento tardio, reembolso, liquidação e reconciliação sem guardar dados de cartão. Na Fase 4, confirmação simulada apenas em ambiente de teste; pagamentos reais são integrados na Fase 5 após validação e contratação de fornecedor.
- **RF-37:** não confirmar por redirect, screenshot ou comprovativo não reconciliado. Expor histórico financeiro apenas a utilizadores autorizados.

## F. Conclusão, avaliações e denúncias

- **RF-38:** após o horário local de check-out, job do servidor conclui a reserva; disputa aberta não suspende essa transição. O estado da disputa e o seu encerramento administrativo são independentes da conclusão da reserva.
- **RF-39:** após conclusão da estadia e até 14 dias após check-out, hóspede submete uma avaliação por reserva com ratings separados do alojamento e anfitrião; anfitrião submete uma avaliação do hóspede. Submissão e publicação seguem o processo normal durante disputas. Reservas canceladas não são elegíveis.
- **RF-40:** publicar automaticamente quando ambas as partes submetem ou termina o prazo de 14 dias, o que ocorrer primeiro, mesmo que exista disputa aberta. A moderação ocorre após a publicação e não suspende silenciosamente o prazo/publicação previstos. Após publicação, avaliação é imutável salvo intervenção administrativa justificada.
- **RF-41:** cada avaliação permite uma resposta pública do destinatário, publicada automaticamente e sujeita a moderação posterior. Mantém-se uma resposta por avaliação e as direcções aprovadas: anfitrião responde à avaliação do hóspede e hóspede à avaliação do anfitrião. Avaliações e respostas podem ser denunciadas e moderadas; não foi definido procedimento adicional de moderação.
- **RF-42:** utilizador pode denunciar anúncio, avaliação ou comportamento; equipa regista triagem, responsável e resolução.

## G. Painéis e notificações

- **RF-43:** anfitrião gere anúncios, fotos, calendário, regras, reservas, estado de verificação, rendimentos e liquidações, distinguindo valores previstos de pagos.
- **RF-44:** administração gere utilizadores, anfitriões, anúncios/versões, reservas, pagamentos, reembolsos, comissões, denúncias e relatórios por permissões segregadas.
- **RF-45:** acções privilegiadas registam auditoria. Está aprovado registar individualmente visualizações, downloads, emissão de URLs temporárias, tentativas de acesso não autorizado, substituições e eliminações autorizadas de documentos de identidade. Campos técnicos do evento não foram aprovados individualmente; não guardar conteúdo documental, tokens ou URLs assinadas. A emissão de URL não prova leitura efectiva; retenção sujeita a validação jurídica.
- **RF-46:** MVP inclui notificações in-app e email para conta/segurança, revisão de anúncio, reserva, pagamento/reembolso, check-in/out/conclusão, avaliações/respostas e suporte.
- **RF-47:** outbox com idempotência, retries e registo de falha; falha de email não reverte reserva/pagamento. Não incluir documentos ou dados financeiros sensíveis. SMS e push fora do MVP.
- **RF-48:** uma disputa, por si só, não suspende nem retém payout; aplica-se o processo normal de liquidação. O calendário e as restantes condições gerais de payout permanecem pendentes.

## Requisitos não funcionais

- **RNF-01 Segurança:** RLS por omissão, validação servidor, menor privilégio, segredo nunca no cliente.
- **RNF-02 Integridade:** dinheiro e reserva transaccionais, idempotentes e reconciliáveis.
- **RNF-03 Localização:** Português, AOA e `Africa/Luanda` no lançamento em Angola; outros mercados exigem configuração explícita.
- **RNF-04 Acessibilidade:** interface responsiva/mobile-first, navegação por teclado, labels, foco e contraste.
- **RNF-05 Fiabilidade:** erros explícitos, observabilidade redigida, backups e recuperação definidos antes de produção.
- **RNF-06 Compatibilidade:** browsers móveis modernos; i18n sem concatenar strings e datas sempre com zona explícita.
- **RNF-07 Privacidade:** minimização, retenção e eliminação/anonimização sujeitas a política jurídica aprovada.

## Critérios de aceitação transversais

Nenhum endpoint confia em campos sensíveis enviados pelo cliente; acesso cross-user é negado; preço é recalculado no servidor; eventos repetidos não duplicam pagamentos; concorrência não duplica ocupação; pagamentos tardios não reabrem datas; localização exacta não é entregue antes da autorização nem por API pública; o acesso do hóspede termina no check-out previsto guardado na reserva, independentemente de `completed`; falhas não produzem estado de sucesso falso.
