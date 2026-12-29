# Critérios de Aceitação do MVP

## Estado e utilização

Este documento define critérios e evidências a usar em fases futuras. Não afirma que código, serviço, teste, migration, tabela, policy RLS ou integração exista. A execução de testes dependerá de autorização e de ambiente isolado apropriado; esta harmonização documental não executa testes com serviços externos.

As regras de produto abaixo são decisões aprovadas na baseline. Mecanismos de teste e controlos técnicos são propostas para verificar essas regras e continuam sujeitos à aprovação técnica. Pendências não são convertidas em defaults.

## Taxonomia comum de prontidão

Esta taxonomia é a mesma nos quatro documentos:

- **Bloqueado:** o escopo declarado não pode passar o gate enquanto existir um bloqueio aplicável.
- **Condicionado:** pode prosseguir trabalho independente de preparação; a aceitação do escopo continua condicionada aos bloqueios identificados.
- **Pronto para iniciar:** dependências, decisões e validações do escopo declarado estão satisfeitas. Não significa autorização para implementar.

Separar sempre o estado dos motivos, usando as etiquetas `[owner]`, `[externo]`, `[operacional]`, `[técnico]` e `[módulo:Mxx]`. A prontidão actual e os motivos por módulo são os da `MVP_DEPENDENCY_MATRIX.md`; um critério que dependa de pendência aberta permanece bloqueado mesmo que outros critérios do módulo possam ser preparados.

## Evidência exigida para uma futura aprovação

Para cada módulo, a evidência futura deve identificar requisito, versão/build examinado, ambiente não produtivo autorizado, caso de teste, resultado esperado/obtido e artefacto redigido. Testes com fornecedor real exigem validação/contratação e ambiente autorizado. Não incluir credenciais, documentos, tokens, URLs assinadas ou dados financeiros sensíveis.

Cada cenário executável deve ser registado com **Pré-condições**, **Acção**, **Resultado esperado** e **Evidência**. As pré-condições devem indicar dados/estados de teste e decisões/validações satisfeitas; se alguma decisão necessária estiver aberta, registar o cenário como bloqueado, sem substituir a decisão por um valor presumido. A evidência deve demonstrar o resultado sem expor segredos ou dados privados.

A distribuição das evidências por gate das Fases 0–6 está em `MVP_EXECUTION_PLAN.md`; aplicam-se os campos e salvaguardas gerais acima sem duplicar o mapeamento neste documento.

A aceitação de um módulo exige:

- resultados reproduzíveis para casos positivos, negativos e limites aplicáveis;
- demonstração de autorização por actor/recurso, sem acesso cross-user;
- evidência de concorrência e idempotência nos fluxos que alteram estado;
- falhas/retries/recuperação sem estado de sucesso falso;
- revisão das pendências aplicáveis e aprovação do gate pelo owner;
- validações externas e operacionais quando identificadas como pré-condição.

## Critérios por módulo

### M01 — Fundação técnica e estrutura

- **Positivo:** após aprovação da stack e serviços, build, verificação de tipos e pipeline da fase passam em ambientes isolados.
- **Negativo:** nenhum segredo ou credencial de produção aparece no bundle cliente, logs ou ambiente de teste.
- **Evidência/testes:** build/typecheck/CI, segregação de ambientes e inspecção de artefactos. Stack e região continuam propostas até aprovação.

### M02 — Autenticação e gestão de contas

- **Positivo:** uma conta pode actuar como hóspede e anfitrião, com capacidades distintas. Após aprovação do desenho de autenticação aplicável, os fluxos aprovados de registo, login, logout e recuperação funcionam; sessões podem ser revogadas segundo esse desenho.
- **Negativo/autorização:** utilizador não consegue atribuir a si próprio papel privilegiado; actor não acede ou altera conta alheia; visitante não executa acções autenticadas.
- **Pendências:** login social está excluído do MVP (RF-02); a conta única com capacidades distintas está aprovada (RF-04). O serviço/fornecedor de autenticação, métodos restantes, sessão, papéis, grants, autorização e testes aplicáveis continuam dependentes de TECH-08. MFA permanece uma recomendação técnica, não uma decisão aprovada. M02 mantém-se bloqueado até satisfazer as dependências aplicáveis.
- **Evidência/testes:** após aprovação de TECH-08, validar a matriz de acesso anon/autenticado/owner/admin, sessões e tentativas de elevação, em ambiente isolado.

### M03 — Perfis e anfitriões

- **Positivo:** dados de verificação e nome legal são separados do nome público; apenas actores autorizados consultam o estado/dados conforme o processo aprovado; publicação depende dos requisitos de verificação aprovados.
- **RF-06 — estados verificáveis:** demonstrar que `pending`, `under_review`, `verified`, `rejected` e `suspended` são representados conforme o estado existente; apresentar o motivo quando aplicável. Este critério não define transições nem uma sequência obrigatória entre estados.
- **Negativo/autorização:** API/perfil público não revela nome legal, documentos ou evidências; outro utilizador não lê nem altera a verificação.
- **Falhas/recuperação:** pedido incompleto/rejeitado permanece no estado apropriado e não é apresentado como verificado.
- **Pendências/evidência:** tipos documentais, retenção, mecanismo/fornecedor, revisão e recurso dependem de validação jurídica/operacional.

### M04 — Gestão e aprovação de alojamentos

- **Positivo:** anúncio novo não fica público antes da aprovação; público continua a receber a última versão aprovada enquanto alteração relevante aguarda revisão.
- **RF-10 — elementos do anúncio:** verificar que os elementos enumerados no requisito estão associados ao anúncio conforme aplicável: título, descrição, tipo, capacidade, endereço/localização, município/província, fotografias, comodidades, regras, preço, moeda e horários. M04 cobre os dados do anúncio; M05 cobre as fotografias e o seu estado de aprovação. Não inferir formatos, limites ou regras de validação adicionais.
- **OWN-02 — decisão aprovada (Alternativa A):** alterações substantivas dentro das sete categorias de RF-12 — título e descrição principal; localização; capacidade e tipologia; comodidades essenciais; regras; fotografias essenciais; segurança, acessibilidade e condições — exigem revisão prévia.
- **Excepções aprovadas:** alteração de preço; calendário e disponibilidade; correcções ortográficas sem mudança de sentido; alterações administrativas sem impacto no conteúdo; e outras alterações não consideradas relevantes. A quinta excepção aplica-se exclusivamente a alterações fora das sete categorias de RF-12 e não dispensa a revisão de alterações substantivas dentro delas.
- **Classificação e revisão:** o anfitrião identifica a alteração e propõe a classificação, mas não pode confirmar unilateralmente uma dispensa. A confirmação exige avaliação independente; dúvida ou discordância segue para moderação. A versão aprovada continua pública enquanto a nova versão aguarda revisão.
- **Rastreabilidade:** preservar referências à versão anterior e à proposta, categorias alteradas, classificação, fundamento/evidência, decisão, responsável e resultado da revisão quando aplicável. Não criar exemplos, critérios, responsáveis/permissões específicos ou prazos/SLA adicionais.
- **Negativo:** versão rejeitada/pendente não substitui a aprovada; utilizador não altera anúncio de outro anfitrião; a quinta excepção não é usada para contornar revisão nas categorias de RF-12.
- **Evidência/testes:** submissão, aprovação, rejeição, alteração pendente, suspensão por segurança/fraude e ownership.
- **Pendências/dependências:** critérios adicionais não aprovados permanecem pendentes. Identidades, competências e permissões dependem de TECH-08/OWN-09; procedimentos e SLA continuam pendentes. M04 permanece bloqueado pelas dependências da matriz.

### M05 — Fotografias e armazenamento

- **Positivo:** apenas imagens aprovadas são apresentadas publicamente; documentos de identidade ficam em área privada com acesso limitado.
- **Negativo/autorização:** utilizador não enumera nem acede a objectos alheios; API pública não revela documento, caminho privado, token ou URL assinada.
- **Auditoria aprovada:** registar individualmente visualização, download, emissão de URL temporária, tentativa de acesso não autorizado, substituição e eliminação autorizada de documentos.
- **Limite de evidência:** emissão de URL não demonstra leitura efectiva; não guardar conteúdo documental, tokens ou URLs assinadas em eventos.
- **Evidência/testes:** validação futura de tipo/tamanho/ownership e cobertura das seis operações, após fornecedor e retenção validados; formato de evento permanece proposta.

### M06 — Pesquisa, localização e disponibilidade

- **Positivo:** filtros de localização, datas, hóspedes, capacidade e critérios aprovados retornam resultados paginados coerentes; regras de estadia aprovadas são aplicadas.
- **RF-18 — detalhe do alojamento:** para um anúncio público, verificar que a página de detalhe apresenta fotografias aprovadas, descrição, regras, comodidades, zona/localização aproximada, calendário e preço discriminado a partir das respectivas fontes em M04, M05, M06 e M08-P; apresentar avaliações públicas existentes segundo M11. Não exigir avaliações quando não existirem avaliações elegíveis. A evidência não deve pressupor ordem visual, layout ou conteúdo adicional, nem expor localização exacta.
- **Limites verificáveis:** testar estadias de 1 e 30 noites como dentro do intervalo e 31 noites como fora; testar antecedência até 12 meses e além desse limite; testar disponibilidade no próprio dia sem inventar antecedência mínima. A decisão sobre o instante exacto do check-in está adiada pelo owner (OWN-12): a baseline diverge entre “antes do horário” e “até ao horário”, pelo que não se aprova comportamento inclusivo nem exclusivo. O caso de teste no instante exacto e a aceitação correspondente ficam bloqueados até nova decisão; não introduzir tolerância. Qualquer antecedência mínima definida pelo anfitrião respeita os limites aprovados.
- **OWN-03 — horários:** o modelo de limites comuns da plataforma está aprovado. Padrões: check-in às 14h00 e check-out às 11h00, na hora local do alojamento, inicialmente `Africa/Luanda`; horários e regras aplicáveis ficam em snapshot na reserva. Os valores numéricos mínimos/máximos permanecem pendentes; não aceitar cenários que dependam deles. A inclusividade dos extremos está adiada em OWN-03. OWN-12 mantém-se separadamente adiada quanto ao instante exacto do check-in; não escolher valores nem criar tolerâncias.
- **Privacidade/autorização:** visitante e hóspede sem reserva recebem província, município e zona aproximada, nunca rua/número/coordenadas exactas. Localização exacta só é fornecida pelo servidor ao anfitrião dono, administração legitimamente autorizada/auditada ou hóspede com reserva confirmada, não cancelada e antes do instante de check-out previsto guardado na reserva.
- **Revogação negativa:** pedido do hóspede após cancelamento ou no instante previsto de check-out é negado imediatamente, mesmo antes de `completed`; disputa, check-out efectivo ou atraso de job não prolongam o acesso.
- **Evidência/testes:** chamadas por actor/estado/instante, API pública e tentativas de acesso directo; testar zona horária e reserva no próprio dia. Casos antes/depois do limite não resolvem a ambiguidade do instante exacto; o cenário exacto permanece bloqueado por OWN-12.
- **Pendências:** fonte administrativa, fornecedor geográfico e mapa/raio são dependências; a arquitectura server-side para a localização privada exige validação operacional.

### M07 — Reservas e concorrência

- **OWN-03/OWN-12:** o modelo de limites comuns está aprovado, mas os valores mínimos/máximos continuam pendentes; a inclusividade dos extremos está adiada em OWN-03. OWN-12 mantém-se separadamente adiada quanto ao instante exacto do check-in. Não aceitar cenários de reserva dependentes dos limites numéricos/inclusividade nem declarar completo o fluxo dependente do instante exacto; trabalho independente pode continuar quando separável.
- **Positivo:** reserva instantânea válida cria `pending_payment` e hold normal de 15 minutos; apenas pagamento verificado/reconciliação válida permite confirmação.
- **Extensão:** tolerância de até cinco minutos só se há prova verificável de início do pagamento durante o prazo inicial; durante a tolerância, revalidar pagamento e disponibilidade; não confirmar automaticamente.
- **Limites temporais:** sem prova de início atempado, hold é libertado ao terminar os 15 minutos; com prova, a tolerância adicional nunca excede cinco minutos e termina sem confirmação automática, salvo pagamento validado. Um pagamento posterior à libertação não reabre a reserva.
- **Negativo:** pedido inválido ou transição não permitida é rejeitado; pagamento tardio após libertação não reabre nem confirma automaticamente a reserva.
- **Concorrência:** pedidos incompatíveis simultâneos para o mesmo alojamento/período não produzem dupla ocupação; bloqueio do anfitrião também respeita reservas e holds activos.
- **Idempotência/falhas:** repetição de expiração/libertação não duplica efeitos; falha entre gravações não deixa reserva confirmada sem disponibilidade correspondente.
- **Evidência/testes:** corrida reserva-reserva, reserva-bloqueio, reserva-expiração-pagamento; estados/transições da baseline. Mecanismo de lock/constraint é proposta técnica.

### M08-P — Preço e snapshot

- **Pré-condições:** regras e parâmetros comerciais aplicáveis aprovados pelo owner; validação fiscal concluída onde aplicável; regra técnica de validade/versionamento definida. Sem estes elementos, os cenários dependentes ficam bloqueados.
- **Escopo rastreado (RF-31–32):** testar preço por noite, limpeza fixa opcional, adicional por hóspede/noite acima do limite incluído, taxa de serviço configurável para hóspede/anfitrião/ambos, descontos promocionais e por duração, e impostos configuráveis por jurisdição. As regras comerciais e impostos só entram no cenário após aprovação/validação; discriminação de componentes, moeda e total é verificada antes da confirmação.
- **Acção positiva:** calcular os componentes do preço para os dados de teste que correspondem às regras aprovadas e criar o snapshot da reserva.
- **Resultado esperado:** cada componente em AOA é arredondado `HALF_UP` à unidade antes da soma; o snapshot corresponde às regras/valores aprovados e uma reserva confirmada não é recalculada retroactivamente.
- **Acção negativa/limite:** repetir o cálculo com o mesmo conjunto de entradas; alterar uma regra apenas em cenário versionado aprovado; testar desconto promocional e por duração apenas após os respectivos termos estarem definidos.
- **Resultado esperado:** entradas iguais e mesma versão produzem resultado idêntico; mudança de versão não altera snapshot já confirmado; caso sem regra/termo aprovado não é aceite como resultado comercial.
- **Evidência:** entrada de teste, versão de regra, decomposição dos componentes antes/depois do arredondamento e snapshot redigido, ligados a RF-31–34. Não fixar valores, percentagens ou elegibilidade por este critério.

### M08-G — Pagamentos e reconciliação

- **Pré-condições:** Fase 4 usa apenas simulador isolado em ambiente de teste; execução real exige fornecedor, entidade/operação, contrato, sandbox/API, webhooks e validações aprovados na Fase 5.
- **Acção positiva de teste:** iniciar e processar pagamento simulado; depois, em fase autorizada, processar evento real autenticado e conciliável.
- **Resultado esperado:** o simulador fica identificável como simulado e nunca confirma pagamento real nem é utilizável em produção; a confirmação real só ocorre após verificação/reconciliação aprovada.
- **Acção negativa:** enviar redirect/comprovativo isolado, assinatura inválida, evento desconhecido, evento repetido ou eventos fora de ordem; simular timeout/falha do fornecedor.
- **Resultado esperado:** nenhum sinal não autenticado confirma pagamento; repetição não duplica cobrança/confirmação; timeout/falha permanece explicitamente pendente ou falhado, reconciliável e sem sucesso falso.
- **Evidência:** resultado do simulador separado do real; evento autenticado/redigido, deduplicação, transições, falha/retry e reconciliação. Credenciais e dados financeiros sensíveis não entram nos artefactos.
- **Pendências:** métodos, fornecedor, contrato, settlement, taxas, API, sandbox e regulação permanecem abertos. Métodos locais/cartões são candidatos, não integrações disponíveis.

### M09 — Cancelamentos e reembolsos

- **Pré-condições:** política de cancelamento/reembolso aplicável foi decidida pelo owner; operação real depende do fornecedor validado/contratado. Sem política, os casos dependentes ficam bloqueados.
- **Acção positiva:** cada actor elegível cancela uma reserva de teste conforme a política aprovada; verificar libertação de disponibilidade e intenção de reembolso.
- **Resultado esperado:** acção autorizada, motivo e transição correspondem à política; cancelamento, libertação e intenção ficam consistentes; reembolso só é concluído após confirmação verificável ou reconciliação autorizada.
- **Acção negativa/idempotência:** actor não elegível tenta cancelar; repetir a mesma solicitação; fazer o fornecedor falhar ou expirar.
- **Resultado esperado:** pedido não autorizado é recusado; repetição não cria segunda libertação/intenção/reembolso; falha fica explicitamente pendente/falhada e recuperável, nunca reportada como sucesso.
- **Evidência:** estado antes/depois, identidade/autorizações redigidas, motivo/auditoria, eventos de reconciliação e prova de que a reserva não foi reaberta. Janelas, montantes, faltas, força maior e taxas permanecem bloqueados até decisão.

### M10 — Gestão de estadias

- **OWN-03:** aplicar o modelo aprovado de limites comuns, horários padrão 14h00/11h00 na hora local do alojamento (inicialmente `Africa/Luanda`) e snapshot na reserva. Os valores numéricos mínimos/máximos permanecem pendentes; não aceitar cenários que deles dependam. A inclusividade dos extremos está adiada em OWN-03. OWN-12 permanece separadamente adiada quanto ao instante exacto do check-in.
- **Positivo:** reserva não cancelada é concluída pelo processo agendado após check-out previsto; a conclusão é independente de disputa aberta.
- **Negativo:** reserva cancelada nunca passa a concluída; disputa, atraso do job ou intervenção administrativa não confundem estados da reserva, estadia e disputa.
- **Autorização:** fim do acesso exacto do hóspede usa o instante previsto congelado, independentemente de check-out efectivo ou estado `completed`.
- **Falhas/recuperação:** job repetido/atrasado é seguro; recuperação não muda a regra temporal nem cria transição inválida.
- **Evidência/testes:** fusos/horários, job repetido, job atrasado, cancelamento e disputa aberta. Tecnologia de agendamento e limites de personalização permanecem dependências.

### M11 — Avaliações e respostas públicas

- **Pré-condições:** estadia concluída segundo M10 e gate de `M15-F` aceite; este gate permanece bloqueado até às pré-condições e evidências próprias da secção M15-F abaixo. Usar submissões antes, exactamente aos 14 dias após check-out e depois do limite.
- **Acção positiva:** cada participante elegível submete uma avaliação; submeter ambas ou avançar até ao fim do prazo; o destinatário submete resposta.
- **Resultado esperado:** avaliação é elegível até 14 dias após check-out; publica automaticamente quando ambas submetem ou o prazo termina, o que ocorrer primeiro; uma resposta pública do destinatário é publicada automaticamente e fica sujeita a moderação posterior.
- **Acção negativa:** tentar avaliar reserva cancelada, submeter segunda avaliação/resposta, ou suspender publicação pela existência de disputa/moderação posterior.
- **Resultado esperado:** acções inelegíveis/duplicadas são recusadas; disputa não suspende submissão/publicação normal; resposta não substitui a avaliação.
- **Evidência:** instante de check-out e submissão, publicação automática, duplicações recusadas, disputa aberta e registo da moderação posterior.

### M12 — Disputas

- **RF-30 / RF-38 — conclusão:** com disputa aberta, uma reserva não cancelada continua elegível para conclusão após o check-out previsto; a disputa não bloqueia nem reverte a conclusão. A reserva cancelada nunca passa a concluída.
- **RF-39–41 — avaliações:** com disputa aberta, submissão e publicação seguem o fluxo normal aprovado, incluindo publicação automática no prazo aplicável e moderação posterior; a disputa não suspende nem adia esse fluxo.
- **RF-48 — payout:** a existência da disputa, por si só, não suspende nem retém payout. O cenário não define calendário, montante ou outras condições de liquidação.
- **RF-19/20 — localização:** uma disputa não prolonga o acesso do hóspede à localização exacta para além do limite aprovado; cancelamento ou chegada ao instante de check-out previsto revogam o acesso segundo RF-20.
- **RF-42 — denúncias:** recepção e registo de denúncias sobre anúncio, avaliação ou comportamento podem ser verificados sem presumir campos ou estados. Triagem, identificação de responsável e resolução só podem ser aceites segundo procedimento aprovado; permanecem bloqueadas por OWN-09. Permissões dependem de TECH-08.
- **Separação de estado/evidência:** o tratamento de uma disputa não altera silenciosamente o estado comercial da reserva, da estadia ou da liquidação. Evidências devem ser redigidas e limitar-se ao resultado observado; não incluir dados privados, credenciais, tokens ou URLs assinadas.
- **Parcial/bloqueado:** os invariantes acima são definíveis pela baseline. Procedimentos, SLA, responsáveis, recursos, permissões e acções administrativas específicas ficam bloqueados por OWN-09/TECH-08. Campos técnicos e retenção de auditoria dependem de TECH-07/EXT-05. Não inventar procedimentos, campos, estados ou regras financeiras.

### M13 — Payout e gestão financeira

- **RF-31–34 — cálculos e snapshot (parcialmente definível):** com parâmetros comerciais e fiscais aprovados, calcular em AOA com precisão decimal, arredondar cada componente `HALF_UP` à unidade antes da soma e preservar o snapshot após confirmação da reserva. Repetir as mesmas entradas e versão de regras deve reproduzir o mesmo resultado. Evidência: entradas de teste, versão aplicável e decomposição/snapshot redigidos. Não fixar valores, taxas, percentagens ou termos de descontos.
- **RF-35–37 — pagamentos (parcialmente definível):** só pagamento verificado ou reconciliação válida pode confirmar reserva; redirect ou comprovativo isolado não constitui confirmação; pagamento tardio após libertação não reabre nem confirma automaticamente a reserva. O simulador da Fase 4 é exclusivamente de teste e nunca prova pagamento real. Evidência futura: transições e eventos redigidos, distinguindo simulado de real. Pagamentos reais dependem de fornecedor, entidade, contrato e validações aplicáveis.
- **RF-27 — reembolsos (parcialmente definível):** o reembolso não pode ser declarado concluído sem confirmação verificável do fornecedor ou reconciliação autorizada. Evidência futura deve demonstrar a confirmação/reconciliação e o estado resultante; falha ou timeout não pode produzir sucesso falso. Fluxos e montantes dependem de OWN-04/OWN-11 e do fornecedor validado.
- **RF-34/48 — reconciliação financeira e payout (parcialmente definível/bloqueado):** registos e snapshots devem ser reconciliáveis sem duplicar efeitos em repetição; a disputa, por si só, não retém payout. A associação de RF-44 a M13 cobre apenas o âmbito financeiro administrativo aplicável, como pagamentos, reembolsos e comissões; não inclui relatórios administrativos RF-44. Estes permanecem bloqueados por OWN-13 até especificação aprovada, conforme a secção RF-44 abaixo. Critérios de valores ou liquidação ficam bloqueados até aprovação das taxas, entidade recebedora, regras fiscais e calendário/condições de payout. Não definir calendário de payout.
- **Autorização/evidência:** dados e operações financeiras só podem ser verificados segundo uma matriz de permissões aprovada; não presumir papel ou grant. TECH-08 bloqueia critérios definitivos de permissões, TECH-07/EXT-05 condicionam auditoria e retenção. Evidências futuras devem ser redigidas e não conter credenciais nem dados financeiros sensíveis.
- **Classificação:** invariantes de arredondamento/snapshot, confirmação verificada, pagamento tardio e payout sem retenção causada apenas pela disputa são definidos pela baseline. Cálculos comerciais, reembolsos de casos específicos, valores de comissão, impostos, integração real e condições/calendário de payout são parciais ou bloqueados pelas decisões e validações pendentes.

#### RF-43 — Painel do anfitrião (rastreabilidade transversal)

- **M03:** verificar o estado de verificação do próprio anfitrião, segundo o processo aprovado.
- **M04/M05:** verificar informação dos anúncios e fotografias do próprio anfitrião; as regras de aprovação de fotografias continuam aplicáveis.
- **M07:** verificar calendário, regras e reservas do próprio anfitrião, sem acesso a recursos de outros anfitriões.
- **M13:** verificar rendimentos e liquidações apenas com informação financeira disponível e autorizada. Distinguir valores previstos de valores efectivamente pagos usando exclusivamente estados e evidências financeiras já aprovados/documentados; se estes não permitirem demonstrar a distinção, manter esse critério bloqueado.
- **Evidência:** associar cada elemento ao módulo de origem e demonstrar a autorização por anfitrião/recurso. Não criar métricas, fórmulas, indicadores, relatórios ou operações financeiras. Valores, impostos e liquidações permanecem condicionados às decisões e validações aplicáveis, incluindo fornecedor e condições de payout.

### M14 — Notificações

- **Positivo:** in-app e email cobrem eventos críticos aprovados, incluindo conta/segurança, revisão, reserva, pagamento/reembolso, check-in/out/conclusão, avaliações/respostas e suporte.
- **Suporte (OWN-09):** a integração e aceitação das notificações de suporte dependem da aprovação dos procedimentos aplicáveis; enquanto OWN-09 estiver pendente, esta categoria permanece bloqueada. Não inferir eventos, gatilhos, destinatários ou procedimentos.
- **Falhas/idempotência:** falha de email não reverte reserva/pagamento; repetição não gera efeito duplicado indevido e permite retries/estado de falha explícito.
- **Privacidade/escopo:** conteúdo não inclui documentos ou dados financeiros sensíveis; SMS e push ficam fora do MVP.
- **Evidência:** testes futuros da outbox e integração de email em ambiente autorizado; fornecedor e limites de entrega por validar.

### M15 — Administração e auditoria

- **Separação de escopo:** esta secção trata do módulo M15 completo. A aceitação de `M15-F` é independente e limitada ao seu gate abaixo; concluir M15 completo não é pré-condição para a Fase 4 nem para M11.
- **Pré-condições:** papéis e operação de moderação aprovados; `M15-F` antecede M11. Retenção e requisitos jurídicos continuam dependências.
- **Acção positiva:** actor autorizado executa separadamente visualização, download, emissão de URL temporária, substituição e eliminação autorizada; efectuar tentativa de acesso não autorizado.
- **Resultado esperado:** as seis operações aprovadas ficam registadas individualmente; eventos não contêm conteúdo documental, tokens ou URLs assinadas; emissão de URL não é apresentada como prova de leitura.
- **Acção negativa/autorização:** moderador tenta aceder a função financeira sem grant; utilizador normal tenta alterar/eliminar registo protegido; actor não autorizado tenta executar operação documental.
- **Resultado esperado:** operações sem autorização são negadas; acesso financeiro respeita segregação; tentativa não autorizada também é registada conforme requisito aprovado, sem divulgar dados privados.
- **Evidência:** matriz de papel/actor, seis tipos de evento e tentativa negada, trilho de alterações e inspecção redigida do conteúdo. Formato/campos append-only e retenção permanecem propostas/validações.

#### RF-42/RF-44 — critérios administrativos e bloqueios

- **RF-42 — recepção/registo:** verificar que denúncias relativas a anúncios, avaliações e comportamento podem ser recebidas e registadas. A baseline define estas capacidades, mas não aprova campos, taxonomia de estados ou procedimento.
- **RF-42 — triagem/responsável/resolução:** verificar estes resultados apenas segundo o procedimento operacional aprovado. OWN-09 mantém estes critérios bloqueados até aprovação; TECH-08 mantém bloqueada a matriz concreta de permissões. Evidência de auditoria depende de TECH-07 e EXT-05.
- **RF-44 — capacidades administrativas:** os âmbitos aprovados incluem gestão de utilizadores, anfitriões, anúncios/versões, reservas, pagamentos, reembolsos, comissões e denúncias. Para cada acção que venha a ser autorizada, a evidência deve demonstrar actor/recurso permitido e negar acção fora da permissão aprovada. A descrição geral de RF-44 não aprova operações, grants ou poderes ilimitados; TECH-08 e as decisões operacionais aplicáveis continuam pré-condições.
- **RF-44 — relatórios:** não aceitar nem implementar critérios de relatórios até existir especificação aprovada (OWN-13). Conteúdo, destinatários, formatos, periodicidade, filtros, métricas e permissões permanecem indefinidos. Este bloqueio é distinto de OWN-09 e TECH-08.
- **Evidências:** apenas artefactos futuros, em ambiente autorizado e redigidos; não incluir dados privados, credenciais, tokens ou URLs assinadas. Aspectos técnicos de auditoria e retenção continuam sujeitos a TECH-07/EXT-05.

#### Gate M15-F — fundação mínima necessária para M11

- **Pré-condições:** identidade de M02 e grants aplicáveis aprovados; acções permitidas e procedimento de moderação definidos/aprovados (OWN-09); matriz de permissões validada (TECH-08); requisitos/campos técnicos de auditoria delimitados sem presumir campos não aprovados (TECH-07); retenção validada (EXT-05). Enquanto qualquer pré-condição aplicável estiver aberta, M15-F e M11 não passam o gate.
- **Acção positiva:** após uma avaliação ou resposta pública ter sido publicada automaticamente, actor com grant aprovado acede à função de moderação e executa uma acção permitida pelo procedimento aprovado.
- **Resultado esperado:** acesso permitido apenas ao actor autorizado; a moderação ocorre depois da publicação e não bloqueia a publicação automática nem a conclusão da estadia. Não altera regras de disputa, reserva ou payout.
- **Acções negativas:** actor sem grant tenta aceder à função de moderação; actor sem grant financeiro tenta aceder a uma operação financeira.
- **Resultado esperado:** ambas as tentativas são recusadas no servidor; permissões administrativas não concedem permissões financeiras por implicação.
- **Auditoria/evidência:** demonstrar o registo auditável da operação privilegiada segundo os requisitos aprovados e apresentar evidência redigida. Não inventar campos, retenção ou um formato de evento; a tentativa não autorizada é registada quando exigido pela regra aprovada aplicável.
- **Critério de passagem:** pré-condições satisfeitas e evidências positivas, negativas, de segregação financeira, auditoria e preservação da publicação automática aceites. M11 permanece bloqueado até este gate e o de M10 serem aceites.

### M16 — Segurança, observabilidade e conformidade

- **Pré-condições:** decisões de stack/região, retenção, mecanismo de autorização e requisitos externos identificados; backup/restore, RTO/RPO e resposta a incidentes definidos antes de produção.
- **Acção positiva:** em ambiente autorizado, executar casos de autenticação/autorização por actor/recurso, segregação entre ambientes e procedimento de restauração aprovado.
- **Resultado esperado:** chamadas autorizadas cumprem a matriz aprovada; dados/segredos não atravessam ambientes nem aparecem em bundle/logs; após restore, os dados e operações incluídos no escopo aprovado podem ser verificados.
- **Acção negativa/falha:** tentar acesso cross-tenant, elevação de privilégio, leitura de documento/localização exacta não autorizada, webhook sem autenticação válida; provocar falha/retry e indisponibilidade conforme cenário.
- **Resultado esperado:** acesso é negado e observável sem expor segredos; retry não duplica operação nem corrompe estado; recuperação segue o procedimento aprovado. RTO/RPO não podem ser aprovados sem valores definidos.
- **Evidência:** relatório de autorização, isolamento de ambiente, amostras de logs redigidos, resultado do restore e exercício de incidente em ambiente autorizado.
- **Pendências:** RLS, grants, região, retenção, residência, acessibilidade e controlos concretos dependem de decisões técnicas e validações externas.

## Testes transversais obrigatórios

### Autorização e privacidade

- Anónimo, titular, anfitrião não proprietário, moderador, finanças e administração recebem apenas os acessos aprovados.
- Alterar `host_id`, `guest_id`, actor ou recurso no pedido não permite acesso cross-user.
- API pública não revela documentos, nome legal, localização exacta, dados financeiros, tokens ou URLs assinadas.
- Localização exacta para hóspede deixa de ser acessível no cancelamento e no instante previsto de check-out, antes mesmo da mudança para `completed`.

### Concorrência e idempotência

- Pedidos simultâneos de reserva e bloqueio não criam sobreposição incompatível.
- Repetir webhook, job, cancelamento, intenção de reembolso, notificação ou reconciliação não duplica efeitos financeiros ou de estado.
- Corridas entre expiração, início de pagamento e confirmação terminam num estado permitido e reconciliável; pagamento tardio nunca reabre automaticamente a reserva.
- Guardas de idempotência devem ser verificadas com a mesma chave/evento e com eventos fora de ordem; não pressupor estratégia, janela de retry ou valores não aprovados.

### Falhas e recuperação

- Indisponibilidade/timeout de fornecedor mantém estado explícito e não produz confirmação ou reembolso fictício.
- Retry de worker/job é seguro; falha de email não altera a operação principal.
- Backup/restore e resposta a incidentes devem ser demonstrados antes da produção; RTO/RPO permanecem bloqueados até serem definidos e validados.

## Condição de aprovação

Critérios marcados como futuros só podem ser usados após autorização da fase de implementação correspondente. A aprovação de um teste não resolve uma pendência comercial, jurídica, fiscal ou de fornecedor. Um módulo só passa o gate quando todos os critérios aplicáveis foram demonstrados e as pendências bloqueadoras foram resolvidas ou o escopo dependente foi explicitamente excluído pelo owner.
