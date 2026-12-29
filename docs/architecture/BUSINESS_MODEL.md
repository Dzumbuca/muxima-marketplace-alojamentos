# Modelo de Negócio

## Estado

O âmbito aprovado é avaliar um marketplace para Angola, sem definir agora percentagens, preços, margens, fornecedor ou compromisso de pagamento. Os modelos abaixo são alternativas para decisão; exemplos numéricos e afirmações de cobertura foram removidos.

## Propostas de monetização

1. **Comissão ao anfitrião:** percentagem ou valor acordado sobre estadias concluídas; simples para comunicar ao hóspede, mas reduz o valor líquido do anfitrião.
2. **Taxa ao hóspede:** taxa de serviço discriminada no checkout; preserva o preço anunciado, mas aumenta o preço final.
3. **Modelo dividido:** taxas transparentes para ambos os lados, com regras por mercado e método de pagamento.
4. **Subscrição profissional:** plano opcional para anfitriões com mais ferramentas; não deve ser necessário para publicar no MVP.
5. **Serviços adicionais:** promoção de anúncios ou ferramentas de gestão apenas após validação de procura e impacto na confiança.

Comparar cada modelo com custo real de processamento, suporte, fraude, impostos, reembolsos, liquidação e aquisição de clientes. Não lançar com taxa ou margem até existir aprovação comercial e contabilística.

## Formação do preço

O checkout apresenta, antes da reserva, preço/noite, número de noites, limpeza, hóspedes extra, taxa da plataforma, impostos aplicáveis, descontos e total. Descontos promocionais e por duração fazem parte dos requisitos aprovados. O anfitrião define preço/noite, taxa de limpeza fixa, hóspedes incluídos e adicional por hóspede/noite. Quem configura os descontos e as respectivas regras comerciais permanece por definir; não inferir percentagens, limites, elegibilidade, acumulação, campanhas ou prioridades. A plataforma configura taxa de serviço para hóspede, anfitrião ou ambos. Impostos só são calculados quando a jurisdição e a regra forem validadas; não há percentagens por defeito.

Guardar moeda AOA e valores em unidades inteiras de Kwanza no MVP. Calcular com precisão decimal, arredondar cada componente `HALF_UP` à unidade de Kwanza e somar os componentes já arredondados. Guardar snapshot de componentes, descontos, taxas, impostos e regra aplicada; reservas confirmadas não são recalculadas após alteração de preço. Percentagens/valores das taxas e impostos continuam por aprovar.

## Pagamentos em Angola

Multicaixa Express, referências, transferências bancárias e cartões são **candidatos de avaliação**, não integrações disponíveis ou contratadas. Para cada candidato confirmar: entidade contratual, cobertura de merchant, liquidação, taxas, moeda, sandbox, API/documentação, webhooks, idempotência, estornos, fraude, suporte e requisitos regulatórios.

Stripe e qualquer outro fornecedor internacional permanecem **não confirmados** para a entidade, jurisdição e operação pretendidas. Não desenhar fluxos como disponíveis antes dessa verificação.

Se transferência manual for aprovada para o MVP, só um operador com perfil financeiro pode reconciliar crédito efectivamente confirmado na conta da plataforma, registando referência, actor e evidência mínima. Um comprovativo enviado pelo cliente, por si só, não confirma pagamento.

## Cancelamentos e reembolsos

Hóspede pode cancelar reserva confirmada conforme a política versionada aceite na reserva. Anfitrião só pode cancelar nos casos permitidos pela política da plataforma, com justificação; administração pode cancelar excepcionalmente com motivo obrigatório e auditoria. As janelas, consequências, faltas, força maior e taxas não reembolsáveis ainda carecem de decisão. Guardar política, cálculo, instante e resultado na reserva.

O motor de reembolso aplica a política e cria pedido auditável. Cancelamento, libertação de disponibilidade e intenção de reembolso são gravados atomicamente; chamada ao fornecedor é assíncrona e idempotente. O estado só muda para reembolsado após confirmação do fornecedor ou reconciliação autorizada. Pagamento tardio após expiração requer tratamento de excepção e decisão de reembolso/crédito conforme suporte confirmado; nunca reabre automaticamente a reserva.

## Confiança e operação

- Verificação do anfitrião antes da publicação: nome legal completo, documento válido, email/telefone verificados e legitimidade para disponibilizar imóvel; fotografia ou verificação adicional quando necessária. O nome legal e a evidência são privados e distintos do nome público. Tipos documentais, retenção legal e eventual fornecedor dependem de validação externa.
- Anúncio novo fica invisível até aprovação. Alterações relevantes aguardam aprovação, mantendo a última versão publicada. São excepções aprovadas à revisão prévia alterações de preço, calendário/disponibilidade, correcções ortográficas sem mudança de sentido, alterações administrativas sem impacto no conteúdo e outras alterações não consideradas relevantes. Os critérios para classificar outras alterações como não relevantes permanecem por definir; não inferir critérios automáticos ou categorias adicionais. Segurança/fraude pode suspender anúncio.
- Factores automatizados podem priorizar revisão, não rejeitar sem processo de recurso.
- Reserva conclui automaticamente após check-out previsto, excepto se cancelada. Disputa segue ciclo independente de revisão administrativa e não adia a conclusão. Submissão e publicação das avaliações seguem o processo normal durante uma disputa: prazo de 14 dias após check-out; publicação automática quando ambas as partes submetem ou termina o prazo, o que ocorrer primeiro. A moderação é posterior e não suspende silenciosamente a publicação prevista; denúncias e intervenções administrativas não alteram o fluxo normal. Cada avaliação permite uma resposta pública do destinatário, publicada automaticamente e sujeita a moderação posterior.
- A existência de disputa, por si só, não retém o payout; aplica-se o processo normal de liquidação. O calendário e as restantes condições gerais de payout continuam pendentes.
- Processo de apoio e disputa com prazos e responsabilidades aprovados antes do lançamento.

## Política operacional confirmada

Reserva é instantânea, sem aceitação manual do anfitrião: `pending_payment` bloqueia por 15 minutos. Até cinco minutos adicionais só com prova de início do pagamento durante o prazo inicial; a tolerância exige revalidar pagamento e disponibilidade e não confirma automaticamente. Holds vencidos são expirados e libertados; pagamento após libertação vai para reconciliação e eventual reembolso, nunca confirma reserva automaticamente.

Estratégia de aceitação de pagamentos aprovada: simulador exclusivamente de testes na Fase 4; pagamentos reais na Fase 5, após validação e contratação de fornecedor. O simulador não comprova integração real nem pode ser usado em produção. Multicaixa Express, referências, transferências e cartões permanecem candidatos, não fornecedores ou integrações aprovados.

Estadia inicial: mínimo uma noite, máximo 30, antecedência máxima 12 meses; reserva no próprio dia permitida até ao horário de check-in; sem antecedência mínima por defeito, podendo anfitrião definir uma maior. Horário padrão local: check-in 14:00 e check-out 11:00; anfitrião pode personalizar dentro dos limites gerais. A regra aceite fica congelada na reserva.

Visitantes vêem província, município e bairro/zona aproximada; morada exacta é disponibilizada ao hóspede com reserva confirmada apenas até ao instante de check-out previsto guardado na reserva, ao anfitrião dono do alojamento e à administração legitimamente autorizada e auditada. O servidor revalida o acesso em cada pedido. Cancelamento ou chegada ao instante previsto revogam imediatamente o acesso exacto do hóspede; check-out efectivo, estado `completed`, disputa ou processo operacional não prolongam o acesso. A proposta de arquitectura aceite para documentação prevê que a tabela de localização privada não seja directamente acessível por clientes e que APIs públicas só forneçam localização aproximada; não está implementada.

Notificações MVP: in-app e email para eventos críticos; SMS e push fora do MVP. Preferências aplicam-se a comunicação não essencial, não a notificações transaccionais/de segurança.

## Decisões pendentes

Percentagens e valores de taxas; percentagens, limites, elegibilidade, acumulação e condições comerciais dos descontos; sujeito que recebe o pagamento; natureza de agente/intermediário; calendarização e entidade de payouts; detalhes da política de reembolso/cancelamento; impostos; fornecedores e métodos locais; prova/fornecedor de verificação; prazos de retenção documental; responsabilidade por fraude/danos e requisitos de licença. Dependem de validação comercial, jurídica, contabilística e operacional.
