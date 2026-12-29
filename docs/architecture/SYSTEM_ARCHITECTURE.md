# Arquitectura do Sistema

## Estado das decisões

Stack abaixo é uma **proposta**, não uma instalação existente nem autorização para configurar serviços.

| Camada | Proposta | Estado |
|---|---|---|
| Web e API | Next.js App Router, React e TypeScript | Proposta |
| Estilos | Tailwind CSS | Proposta |
| Persistência | Supabase PostgreSQL | Proposta |
| Identidade e ficheiros | Supabase Auth e Storage | Proposta |
| Geografia | PostGIS, se pesquisa espacial por raio/mapa entrar no MVP | Proposta condicionada |
| Hosting | Vercel | Proposta |
| Testes | Vitest e Playwright | Proposta |
| Mapas | Mapbox ou Google Maps | Pendente de custos, cobertura, privacidade e contrato |
| Pagamentos | Adaptadores para fornecedores habilitados em Angola | Pendente de validação comercial/jurídica |

## Componentes

1. **Interface Next.js:** páginas públicas, pesquisa, detalhe do alojamento e áreas autenticadas. Usar Server Components para leitura segura e renderização; Client Components apenas onde interacção local o exige.
2. **Camada de aplicação:** Route Handlers para webhooks e integrações externas; serviços de domínio para reservas, preços, cancelamentos e administração. Server Actions podem servir formulários, mas não substituem validação e autorização de domínio.
3. **Supabase Auth:** emite a identidade autenticada. Pedidos do cliente ao PostgREST usam o JWT do utilizador para que RLS aplique as políticas.
4. **PostgreSQL:** fonte de verdade de disponibilidade, estados de reserva e razão financeira. Operações que alteram múltiplas entidades são transaccionais e idempotentes.
5. **Supabase Storage:** imagens públicas aprovadas e documentos privados em buckets separados, com políticas por identidade e recurso.
6. **Processos agendados:** expiração de holds, conclusão da reserva após check-out, publicação de avaliações no prazo e reconciliação. A conclusão não é bloqueada por disputa aberta; disputas seguem um ciclo independente de revisão administrativa. A tecnologia concreta (por exemplo, cron gerido) fica pendente de limites e garantias do fornecedor; cada execução deve ser repetível.
7. **Fornecedores externos:** mapas, verificação de identidade, mensagens e pagamentos atrás de adaptadores para reduzir dependência de um fornecedor.
8. **Notificações:** outbox transaccional e entrega in-app/email; SMS e push ficam fora do MVP. Falha de entrega não reverte a operação de negócio.

## Fluxos críticos

### Criar reserva

1. Validar identidade, anúncio publicado, ocupação, hóspedes e datas no servidor.
2. Calcular subtotal, taxas e total no servidor com política e preço vigentes; persistir um snapshot imutável na reserva.
3. Criar `pending_payment` e hold normal de 15 minutos dentro de transacção, usando lock/constraint PostgreSQL como autoridade final contra concorrência.
4. Gravar tentativa e comando de pagamento na outbox na transacção; o adaptador de teste ou de fornecedor guarda apenas identificadores e estado necessários. Na Fase 4, um simulador exclusivamente de testes exercita o contrato; não representa pagamento real nem pode confirmar reservas em produção. O fornecedor real só é chamado após integração na Fase 5.
5. Em produção, confirmar a reserva apenas depois de prova de pagamento real validada ou reconciliação manual explicitamente autorizada. A integração real ocorre na Fase 5, após selecção, validação e contratação do fornecedor.
6. Até 5 minutos adicionais só se houver prova verificável de início do pagamento antes do fim dos 15 minutos. Esta tolerância não confirma a reserva; antes de confirmar é obrigatório verificar pagamento e disponibilidade.
7. Sem confirmação no prazo aplicável, transicionar para `expired` e libertar datas transaccionalmente. Pagamento depois de libertação entra em excepção para reconciliação/reembolso e não reabre a reserva automaticamente.
8. Cancelamentos de hóspede seguem a política aceite; cancelamentos de anfitrião apenas nos casos permitidos, com motivo; administração pode cancelar excepcionalmente com auditoria. Cancelamento, libertação de datas e criação da intenção de reembolso/outbox são atómicos na base de dados; worker idempotente chama o fornecedor e só marca o reembolso concluído após confirmação verificável ou reconciliação autorizada.

### Revisão de anúncios e localização

Guardar versões submetidas separadas da última versão aprovada. Alterações relevantes exigem revisão; enquanto aguardam decisão, a última versão aprovada continua pública. São excepções aprovadas à revisão prévia alterações de preço, calendário/disponibilidade, correcções ortográficas sem mudança de sentido, alterações administrativas sem impacto no conteúdo e outras alterações não consideradas relevantes. Os critérios para classificar outras alterações como não relevantes permanecem por definir; não inferir critérios automáticos ou categorias adicionais. A administração pode suspender por segurança, fraude ou incumprimento grave.

O servidor fornece ao público somente zona aproximada. Morada e coordenadas exactas são devolvidas ao anfitrião proprietário, à administração legitimamente autorizada e auditada, e ao hóspede enquanto a reserva estiver confirmada, não cancelada e ainda antes do instante de check-out previsto guardado na reserva. O acesso do hóspede é verificado no servidor em cada pedido e revogado no cancelamento ou nesse instante; não depende de check-out efectivo, do atraso do job que muda a reserva para `completed`, nem recebe extensão por disputa ou processo operacional. APIs públicas nunca expõem a localização exacta. Não enviar localização exacta ao browser antes da autorização.

### Regras de estadia e preço

Default inicial: 1–30 noites, reserva até 12 meses antes, no próprio dia até ao horário local de check-in; sem antecedência mínima obrigatória, mas o anfitrião pode aumentá-la. Check-in/out por defeito às 14:00/11:00 locais; anfitrião pode personalizar dentro dos limites gerais. Persistir regra e horários como snapshot.

Preço calcula-se no servidor com noite, limpeza, hóspedes extra, taxa da plataforma, impostos configurados e descontos promocionais ou por duração, cuja inclusão no âmbito está aprovada. Percentagens, limites, condições comerciais e regras específicas dos descontos permanecem por definir. Usar precisão decimal; arredondar cada componente `HALF_UP` à unidade monetária configurada (AOA inteiro no MVP) e somar componentes arredondados. Persistir snapshot; não recalcular reservas confirmadas.

### Webhook de pagamento

Receber corpo bruto, validar assinatura e timestamp segundo o fornecedor, deduplicar por identificador do evento, registar evento e transição em transacção. Repetições devem devolver resultado idempotente. Nunca confiar no redirect do browser, no comprovativo carregado pelo hóspede ou em payload sem assinatura.

## Conclusão, disputas e liquidação

Um processo agendado conclui a reserva após o check-out previsto, excepto quando a reserva já foi cancelada, que nunca passa a concluída. A disputa tem ciclo independente e a sua revisão administrativa não suspende a conclusão da reserva.

Avaliações seguem o fluxo normal durante disputas. A existência de disputa, por si só, não suspende nem retém o payout; aplica-se a política normal de liquidação. O calendário e as restantes condições de payout continuam pendentes de decisão comercial/operacional.

Como proposta técnica, manter separados o estado da reserva, os eventos/estado da estadia, o ciclo da disputa, o encerramento administrativo da disputa e o estado de liquidação financeira. `completed` representa apenas o estado final da reserva; não é reutilizado para encerrar uma disputa ou liquidar fundos.

## Avaliações e notificações

Após check-out, job do servidor conclui a reserva, excepto se tiver sido cancelada. Disputa aberta não suspende a conclusão. Hóspede submete uma avaliação por reserva com ratings separados para alojamento/anfitrião; anfitrião submete uma para hóspede, também durante uma disputa. Prazo: 14 dias após check-out. Publicar automaticamente quando ambas forem submetidas ou no fim do prazo, o que ocorrer primeiro. A moderação das avaliações é posterior à publicação e não suspende silenciosamente a publicação prevista; denúncias e intervenções administrativas são tratadas separadamente do fluxo normal. Cada avaliação admite uma resposta pública do destinatário, publicada automaticamente e sujeita a moderação posterior, sem pré-moderação obrigatória.

In-app e email são canais MVP. Eventos críticos incluem conta/segurança, revisão de anúncio, reserva, pagamento/reembolso, check-in/out, avaliações, respectivas respostas públicas e suporte. A categoria de avaliação inclui as respostas públicas, publicadas automaticamente e moderadas posteriormente. Outbox com idempotência/retries; falha de email não altera estado de reserva/pagamento. Não incluir documentos ou dados financeiros sensíveis.

## Acesso a dados e transacções

Preferir acesso via Supabase com JWT de utilizador e RLS para operações do utilizador. Operações privilegiadas não usam a chave `service_role` no browser. Se esta chave for necessária no servidor, limitar módulos e permissões, auditar cada uso e nunca reutilizar a autorização do cliente. Evitar acesso directo à base de dados que contorne RLS sem uma estratégia explícita de identidade e transacção.

**Proposta de arquitectura aceite para registo, sujeita a validação operacional — `property_private_locations`:** a tabela não deve ser acessível directamente por clientes ou APIs públicas; permissões SQL devem negar acesso directo às roles de cliente e RLS deve permanecer activa como defesa adicional. Leituras exactas passam por operações server-side específicas que revalidam identidade, papel e relação com o alojamento em cada pedido. O hóspede só acede se a reserva estiver confirmada, não cancelada e antes do instante de check-out previsto guardado na reserva; o anfitrião só acede ao próprio alojamento; acesso administrativo exige papel autorizado e auditoria. APIs públicas fornecem apenas localização aproximada. Credenciais privilegiadas ficam no servidor; operações que possam contornar RLS validam explicitamente o actor. Esta é uma proposta, não uma implementação nem evidência de vulnerabilidade implementada.

O nome legal completo e os documentos de verificação são dados privados, separados do nome público do perfil. Nunca os incluir em respostas ou vistas públicas. O registo individual de visualização, download, emissão de URL temporária, tentativa de acesso não autorizado, substituição e eliminação autorizada de documentos está aprovado. Os campos técnicos do evento e o mecanismo para observar acesso efectivo ao Storage continuam propostas técnicas; a emissão de URL não prova leitura. Nunca registar conteúdo documental, tokens ou URLs assinadas. A retenção dos registos continua sujeita a validação jurídica.

As funções RPC críticas devem ter assinatura e permissões mínimas, validar actor/estado, usar `SECURITY INVOKER` por omissão e evitar `SECURITY DEFINER` salvo necessidade justificada, `search_path` fixo e revisão de segurança.

## Localização, moeda e tempo

- Guardar datas de estadia como datas locais do alojamento (`date`/intervalo semiaberto `[check-in, check-out)`); guardar instantes de eventos em `timestamptz`.
- Cada alojamento tem zona IANA explícita; o valor inicial proposto para Angola é `Africa/Luanda`.
- Guardar código ISO de moeda junto de cada montante; cálculo decimal, sem ponto flutuante binário. Para AOA no MVP, arredondar cada componente `HALF_UP` à unidade inteira e depois somar. Escalas para outras moedas são configuradas por mercado.
- Usar PostGIS `geography(Point, 4326)` e índice GiST apenas se consultas por distância forem requisito aceite. Província/município continuam campos normalizados.

## Ambientes e operação

Separar desenvolvimento local, staging e produção com projectos/credenciais independentes. CI deve executar lint, verificação de tipos, Vitest, testes de políticas e Playwright contra dados efémeros ou staging autorizado. Não usar dados nem credenciais de produção em testes.

Vercel, Supabase, observabilidade e tarefas agendadas são propostas sujeitas à validação de região, custos, retenção, limites de execução, backups e requisitos legais. Registar logs sem tokens, documentos de identidade ou payloads completos de pagamento.
