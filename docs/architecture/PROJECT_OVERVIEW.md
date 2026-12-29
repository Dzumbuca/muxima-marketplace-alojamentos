# Visão Geral do Projecto

## Estado desta especificação

Esta documentação é a base de planeamento do Marketplace de Alojamentos e Reservas. Não descreve uma aplicação já implementada, contratos com fornecedores, serviços configurados nem decisões comerciais finais.

- **Requisitos confirmados pelo owner:** marketplace de alojamentos; Angola como mercado inicial; reserva instantânea após pagamento verificado; hold de 15 minutos, com até 5 minutos adicionais quando há prova de início atempado do pagamento; conclusão automática após check-out; disputas independentes da conclusão e sujeitas a revisão administrativa; avaliações recíprocas em 14 dias, incluindo durante disputas; payout sem retenção causada apenas pela existência de uma disputa; regras iniciais de estadia, localização e identidade indicadas neste documento.
- **OWN-02 (Fase 2.24):** Alternativa A — revisão conservadora — aprovada. Alterações substantivas nas sete categorias de RF-12 exigem revisão prévia; a quinta excepção aplica-se apenas a alterações fora dessas categorias. As quatro excepções específicas e o processo de classificação independente, moderação em caso de dúvida e rastreabilidade estão aprovados. Critérios adicionais, papéis/permissões, procedimentos e SLA permanecem pendentes.
- **OWN-03 (Fase 2.24):** modelo de limites fixos comuns da plataforma aprovado. Padrões: check-in 14h00 e check-out 11h00, na hora local do alojamento, inicialmente `Africa/Luanda`; guardar horários/regras aplicáveis como snapshot. Valores mínimos/máximos permanecem pendentes; inclusividade dos extremos está adiada em OWN-03. OWN-12 permanece separadamente adiada quanto ao instante exacto do check-in. Não há requisito de intervalo de limpeza.
- **Outras decisões adicionais do owner:** descontos promocionais e por duração fazem parte do âmbito aprovado; respostas públicas a avaliações são publicadas automaticamente e moderadas posteriormente.
- **OWN-01 (Fase 2.27):** Questão A aprovada — login social fora do MVP; uma evolução futura não está excluída. Questão B aprovada — uma conta pode actuar como hóspede e anfitrião, com capacidades distintas. RF-02 e RF-04 reflectem estas decisões; serviço de autenticação, métodos restantes, papéis, grants e autorização continuam pendentes de TECH-08.
- **Estratégia de pagamentos aprovada:** simulador exclusivamente de testes na Fase 4; integração de pagamentos reais na Fase 5, após validação e contratação de fornecedor.
- **Propostas técnicas:** stack Next.js, TypeScript, Supabase/PostgreSQL, Storage, Tailwind, Vitest, Playwright e Vercel, sujeita à revisão dos documentos. A proposta de proteger `property_private_locations` sem acesso directo por clientes foi aceite para registo como proposta de arquitectura, sujeita a validação operacional; não está implementada.
- **Pendências de decisão comercial do owner:** percentagens, limites, elegibilidade, acumulação e condições comerciais dos descontos; percentagens e valores de taxas. A inclusão de descontos promocionais e por duração permanece aprovada.
- **Pendências de validação externa:** fornecedores de pagamento/mapas/verificação, retenção legal de documentos, impostos e matérias regulamentares aplicáveis. Nenhuma integração ou tarifa é considerada contratada/aprovada.
- **Estado de execução:** nenhum serviço foi configurado e nenhuma aplicação foi implementada nesta fase documental.

## Visão do produto

Ligar hóspedes a anfitriões que disponibilizam casas, apartamentos, quartos e outros alojamentos para estadias de curta ou média duração. A plataforma deverá permitir descobrir alojamentos, verificar disponibilidade, reservar e acompanhar pagamentos, enquanto anfitriões gerem anúncios e reservas e a equipa administrativa modera e opera o serviço.

O MVP destina-se inicialmente a Angola. O desenho deverá permitir localização, moeda, língua, regras de pagamento e fiscalidade por mercado, sem prometer paridade operacional internacional no lançamento.

## Objectivos

1. Permitir pesquisa e reserva com disponibilidade consistente e sem sobreposição.
2. Dar a hóspedes e anfitriões informação transparente sobre preço, regras, estado de pagamento e cancelamentos.
3. Proteger identidade, dados pessoais, documentos e registos financeiros.
4. Suportar moderação, reconciliação de pagamentos e auditoria administrativa.
5. Preparar internacionalização sem fixar agora mercados, fornecedores ou tarifas não aprovados.

## Fora do âmbito do MVP

- Gestão hoteleira empresarial, channel manager e sincronização com terceiros.
- Garantia de cobertura de pagamentos em todos os bancos, cartões ou países.
- Conversão cambial, carteira electrónica ou custódia de fundos sem validação jurídica e contratual.
- Verificação automática de documentos sem fornecedor aprovado.
- Microserviços ou arquitectura multi-região antes de evidência de necessidade.

## Actores e permissões

- **Visitante:** consulta anúncios públicos e pesquisa.
- **Hóspede:** gere perfil, reservas próprias, pagamentos relacionados e avaliações elegíveis.
- **Anfitrião:** submete verificação e gere os próprios anúncios, calendário e reservas recebidas.
- **Moderador:** revê anúncios e denúncias, com acções limitadas e auditadas.
- **Administrador financeiro:** reconcilia pagamentos, reembolsos e liquidações, separado de funções de moderação quando possível.
- **Administrador de plataforma:** gere acessos e operação privilegiada através de controlos de servidor.

Uma pessoa pode actuar como hóspede e anfitrião. A autorização deve ser por acção e recurso, não por um único campo de papel que permita elevar privilégios.

O nome legal completo e os dados de verificação do anfitrião são privados e distintos do nome público apresentado no perfil. Documentos e nome legal não são expostos em APIs ou vistas públicas.

Está aprovado registar individualmente visualizações, downloads, emissão de URLs temporárias, tentativas de acesso não autorizado, substituições e eliminações autorizadas de documentos de identidade. Campos técnicos dos eventos não foram aprovados individualmente e a retenção continua sujeita a validação jurídica.

## Regras de reserva e operação confirmadas

- Reserva instantânea: pedido válido cria `pending_payment` e bloqueia datas; só confirmação de pagamento verificado ou reconciliação válida muda para `confirmed`.
- Hold normal de 15 minutos. Até 5 minutos de tolerância apenas com prova de que o pagamento começou durante os 15 minutos; a tolerância não confirma a reserva e exige revalidação de disponibilidade. Após libertação, pagamento tardio vai para reconciliação/reembolso.
- Estadia: mínimo 1 noite, máximo 30; antecedência máxima 12 meses; reserva no próprio dia permitida antes do horário de check-in. Sem antecedência mínima por defeito, podendo o anfitrião aumentá-la.
- OWN-03: a plataforma usa limites comuns para horários personalizáveis. Padrões: check-in 14h00 e check-out 11h00, na hora local do alojamento, inicialmente `Africa/Luanda`; guardar horários/regras aplicáveis como snapshot. Valores numéricos mínimos/máximos permanecem pendentes; inclusividade dos extremos está adiada em OWN-03. OWN-12 permanece separadamente adiada quanto ao instante exacto do check-in. O intervalo entre horários não define requisito de limpeza.
- OWN-02: anúncio novo só é público após aprovação. Alterações substantivas nas sete categorias aprovadas de RF-12 exigem revisão prévia e não substituem a última versão aprovada enquanto aguardam revisão. As quatro excepções específicas aprovadas são preço, calendário/disponibilidade, correcções ortográficas sem mudança de sentido e alterações administrativas sem impacto no conteúdo. A quinta excepção aplica-se apenas a alterações fora das categorias de RF-12. O anfitrião propõe a classificação, não confirma unilateralmente uma dispensa; a confirmação requer avaliação independente e dúvidas/discordâncias seguem para moderação. Os critérios adicionais para classificar alterações fora das categorias permanecem pendentes. Segurança/fraude pode suspender anúncio.
- Descontos promocionais e por duração fazem parte dos requisitos aprovados; percentagens, limites, condições comerciais e regras específicas permanecem por definir.
- Um processo agendado conclui a reserva após o check-out previsto; reservas canceladas nunca passam a concluídas. Uma disputa é um ciclo independente, sujeito a revisão administrativa, e não bloqueia a conclusão da reserva.
- As avaliações seguem o fluxo normal durante uma disputa: submissão até 14 dias após o check-out e publicação automática quando ambas as partes submetem ou termina o prazo, consoante o que ocorrer primeiro. A moderação é posterior e não pode suspender silenciosamente a publicação prevista.
- Uma disputa, por si só, não retém o payout: aplica-se o processo normal de liquidação. O calendário e as restantes condições gerais de payout continuam por definir.

## Contexto de Angola

- Configuração inicial: Português, fuso `Africa/Luanda` e AOA. Cálculo usa precisão decimal; cada componente é arredondado `HALF_UP` à unidade inteira de AOA e o total soma componentes já arredondados. Escalas de outras moedas exigem configuração explícita.
- Endereços devem suportar província, município e detalhes locais; coordenadas são complemento e não substituem o endereço.
- Visitantes vêem província, município e zona aproximada; morada/coordenadas exactas só são devolvidas no servidor ao anfitrião do alojamento, à administração legitimamente autorizada e auditada, ou ao hóspede com reserva confirmada até ao instante de check-out previsto guardado na reserva. O acesso do hóspede é verificado no servidor em cada pedido e revogado no cancelamento ou nesse instante, sem depender de check-out efectivo, da transição para `completed` ou de extensão por disputa/processo operacional. APIs públicas nunca expõem a localização exacta.
- Multicaixa Express, referências, transferências e cartões são **métodos a avaliar**, não integrações confirmadas.
- Cobertura de rede, confirmação de pagamentos, apoio ao cliente e verificação de anfitriões precisam de processos operacionais próprios.
- A verificação usa nome legal completo, documento válido, telefone e email verificados e prova de legitimidade para disponibilizar o imóvel. Nome legal e documentos são privados; os tipos de documento e a retenção dependem de validação jurídica.

## Critérios de sucesso do MVP

- Um anfitrião aprovado publica alojamentos e gere calendário sem aceder a anúncios de terceiros.
- Um hóspede encontra alojamentos filtrados por local, datas, hóspedes e preço.
- A base de dados impede duas reservas activas incompatíveis para o mesmo alojamento e datas.
- Estados de reserva e dinheiro são reconciliáveis e toda a confirmação de pagamento tem evidência verificável.
- Preço é discriminado e congelado na reserva; anúncios mantêm a última versão aprovada enquanto alterações materiais são revistas.
- Notificações in-app e email cobrem eventos críticos; falha de email não reverte reserva nem pagamento.
- Testes demonstram isolamento de dados, autorização e fluxos críticos; nenhum segredo é entregue ao cliente.

## Princípios de produto

Transparência de preço; confiança e moderação; mobile-first; acessibilidade; minimização de dados pessoais; estados de erro explícitos; desenho incremental; nenhuma integração ou capacidade comercial apresentada como existente sem prova.
