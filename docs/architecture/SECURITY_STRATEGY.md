# Estratégia de Segurança

## Estado e princípios

RLS, RBAC, Storage e controlos abaixo são requisitos/propostas para desenho; **nenhuma policy está criada ou validada numa base de dados**. Aplicar menor privilégio, negar por omissão, validar no servidor e manter Production isolada.

## Identidade e RBAC

Supabase Auth fornece identidade (`auth.uid()`). Roles de plataforma residem numa tabela protegida `user_roles`, não em metadata editável pelo utilizador. Separar hóspede/anfitrião como capacidades de perfil e distinguir moderação, finanças e administração.

Uma função auxiliar de autorização, se necessária para RLS, deve ser pequena, auditada, com `search_path` fixo e acesso limitado. Preferir `SECURITY INVOKER`; uma função `SECURITY DEFINER` exige owner sem login, permissões explícitas e revisão específica. Não confiar em GUCs ou claims enviados pelo cliente sem validação criptográfica e origem controlada.

## Matriz de autorização RLS proposta

Activar RLS em todas as tabelas expostas por API; revogar grants amplos e conceder apenas operações necessárias. Cobertura inicial:

| Recurso | SELECT | INSERT | UPDATE / DELETE |
|---|---|---|---|
| Anúncios | Público lê apenas a versão aprovada e publicada; anfitrião lê as suas versões; moderador lê fila | Anfitrião autenticado cria rascunho/versão (`host_id = auth.uid()`) | Anfitrião edita rascunho; versão material submetida não substitui a publicada até aprovação; suspensão/admin via função auditada |
| Perfil público | Apenas projecção de campos públicos | Utilizador cria o próprio perfil (`id = auth.uid()`) | Próprio utilizador apenas em campos de perfil permitidos |
| Verificações/documentos | Próprio utilizador vê estado; revisor autorizado vê caso atribuído | Próprio utilizador inicia pedido | Nome legal completo, documento e evidências só em área privada; decisão apenas por revisor autorizado; nunca incluir esses dados na projecção pública do perfil; retenção sujeita a prazo legal aprovado |
| Localização privada (`property_private_locations`) | Sem SELECT directo por roles de cliente; acesso exacto apenas por operação server-side autorizada; RLS permanece activa como defesa adicional | Sem escrita directa por roles de cliente | Sem escrita directa por roles de cliente; acessos administrativos apenas por operação autorizada e auditável |
| Reservas | Hóspede dono ou anfitrião do alojamento; localização exacta do hóspede apenas com reserva confirmada, não cancelada e antes do check-out previsto guardado na reserva | Sem INSERT directo: função transaccional verifica preço, capacidade, regras e disponibilidade | Sem mudança directa de estado pelo cliente; cancelamento e transições via serviço/RPC; revogar acesso exacto no cancelamento e no instante previsto de check-out |
| Pagamentos/refunds/payouts/ledger | Apenas participantes recebem uma vista limitada; finanças vê escopo autorizado | Apenas funções de serviço/webhook autenticado | Sem edição directa por utilizadores; correcções por fluxos compensatórios |
| Avaliações | Publicar automaticamente quando ambas submetidas ou termina prazo de 14 dias; moderação posterior não é pré-condição e não suspende silenciosamente a publicação; disputa não suspende submissão/publicação normal | Hóspede/anfitrião participante de reserva concluída, até 14 dias, uma submissão por participante | Imutável após publicação, salvo intervenção administrativa justificada e auditada; denúncias/intervenções são separadas do fluxo normal; uma resposta pública por avaliação, publicada automaticamente e moderada posteriormente |
| Denúncias | Denunciante vê o próprio caso; equipa vê fila atribuída | Utilizador autenticado, com limites de taxa | Apenas equipa responsável actualiza resolução |
| Notificações/outbox | Apenas destinatário vê in-app/email próprio | Serviços autorizados criam eventos idempotentes | Destinatário pode marcar leitura; estado de envio é actualizado por worker autorizado |
| Auditoria administrativa | Apenas equipa com permissão de auditoria | Função privilegiada validada | Sem UPDATE/DELETE por roles normais; retenção definida por política |

`USING` e `WITH CHECK` devem validar simultaneamente identidade, ownership e estado permitido; validar `USING` sem `WITH CHECK` não protege alterações para outro owner. Views públicas devem projectar colunas explicitamente, nunca `SELECT *`.

**Proposta de arquitectura aceite para registo, sujeita a validação operacional — `property_private_locations`:** negar por permissões SQL o acesso directo das roles de cliente e não expor a tabela por APIs públicas; manter RLS activa como defesa adicional, não como único controlo. Cada leitura exacta passa por operação server-side específica que revalida identidade, papel e relação com o alojamento. Hóspede só acede com reserva confirmada, não cancelada e antes do instante de check-out previsto guardado na reserva; anfitrião só acede ao próprio alojamento; administração exige papel autorizado e acesso auditável. O servidor não deve depender de `completed` nem de check-out efectivo para esta autorização. APIs públicas fornecem apenas localização aproximada. Credenciais privilegiadas ficam exclusivamente no servidor; operações que possam contornar RLS validam explicitamente o actor. Isto é uma proposta documental, não uma policy criada, implementação ou evidência de vulnerabilidade implementada.

## Operações privilegiadas

`service_role` e segredos de fornecedor ficam apenas em runtime servidor, nunca em bundle, browser, logs ou repositório. Isolar módulos que o usam, validar actor no servidor e emitir registo de auditoria. Para endpoints de utilizador, preferir JWT de utilizador mais RLS. Operações que contornem RLS não substituem permissões SQL mínimas nem validação explícita de actor. Não contornar RLS em callbacks por conveniência.

## Reservas, concorrência e dinheiro

- Revalidar preço, anúncio, datas e capacidade no servidor; não aceitar total calculado no browser.
- Transacção + lock/constraint PostgreSQL garantem reserva exclusiva.
- Expiração de hold é idempotente; job e pedido de reserva coordenam-se por lock e constraint.
- Verificar assinatura e janela temporal de webhook sobre corpo bruto; deduplicar por ID de evento.
- Confirmar pagamento apenas após evento verificado ou reconciliação bancária autorizada.
- Reembolsos e liquidações seguem estados explícitos e lançamentos compensatórios auditáveis.
- Reserva confirmada passa a `completed` após check-out previsto por processo agendado; reserva cancelada nunca se completa. Disputa tem ciclo independente e não bloqueia essa transição.
- Uma disputa, por si só, não suspende nem retém payout; a política normal de liquidação aplica-se. O momento e as condições gerais de payout continuam por definir.
- Na Fase 4, simulador de pagamento apenas em ambiente de teste; nunca aceitar o seu resultado como confirmação em produção. Pagamentos reais só após integração da Fase 5 com fornecedor validado e contratado.
- Hold normal é 15 minutos; extensão máxima de 5 minutos só com prova de pagamento iniciado no prazo. Sem prova, expira/liberta; após libertação, pagamento tardio exige reconciliação e não confirma reserva.
- Não armazenar PAN/CVV, tokens de pagamento desnecessários ou payloads completos sem redacção e política de retenção.

## Supabase Storage

Separar bucket público de imagens aprovadas de bucket privado de identidade.

- Imagens: leitura pública apenas da versão aprovada; escrita/autoria limitada a anfitrião dono do anúncio; mudanças de fotos essenciais aguardam moderação. Validar MIME real, tamanho, extensão, nome aleatório e estado. Remover metadados EXIF quando adequado e considerar verificação antimalware.
- Documentos: bucket privado; caminho associado a `auth.uid()` e a pedido de verificação; acesso de leitura somente ao titular e revisores autorizados; URLs assinadas curtas geradas no servidor. Registar individualmente visualizações, downloads, emissão de URLs temporárias, tentativas de acesso não autorizado, substituições e eliminações autorizadas. Não guardar conteúdo documental, tokens ou URLs assinadas nos eventos. A emissão de URL não prova leitura efectiva; a observação do acesso ao objecto depende das capacidades/logs do fornecedor ou de entrega mediada, que são dependências técnicas. Retenção exacta pendente de validação jurídica. Não usar URL pública nem confiar só no prefixo do object key.
- Policies devem validar ownership do recurso via relação protegida. Restrições MIME/tamanho configuradas no bucket são defesa adicional, não substituem validação do conteúdo.

### Precisão de localização

Persistir morada/coordenada exacta separada da representação pública aproximada. Visitantes e hóspedes sem reserva recebem apenas província, município e bairro/zona aproximada; mapa usa coordenada perturbada/arredondada, nunca o ponto exacto. Hóspede com reserva `confirmed` e não cancelada pode obter morada/coordenadas exactas via endpoint server-side autorizado somente antes do instante de check-out previsto guardado na reserva. A autorização é revalidada em cada pedido. Cancelamento ou chegada a esse instante revogam imediatamente o acesso do hóspede; check-out efectivo, disputa ou atraso na transição para `completed` não prolongam o acesso. Anfitrião dono e administração legitimamente autorizada podem ver localização exacta, com auditoria administrativa. Não enviar ponto exacto ao browser antes da autorização nem por APIs públicas.

## Aplicação e dados pessoais

Validar schemas no servidor; queries parametrizadas; escapar saída; CSRF/origin protection conforme modelo de sessão; cookies Secure, HttpOnly e SameSite; rate limiting em autenticação, reservas, pesquisas abusivas e denúncias. MFA recomendado para administração/finanças. Retenção, consentimento, direitos do titular, transferência internacional e requisitos angolanos carecem de validação jurídica.

Logs redigem email, telefone, documentos, tokens, cookies e dados financeiros. Backups cifrados, acesso mínimo, rotação de segredos e processo de incidente são requisitos antes do lançamento.

## Auditoria e verificação

Registar aprovação/suspensão de anúncio e versão, alteração de papel, cancelamento e motivo, reconciliação, pagamento, refund, payout, acesso administrativo a morada exacta, decisão de verificação e as seis operações aprovadas sobre documentos de identidade: visualização, download, emissão de URL temporária, tentativa não autorizada, substituição e eliminação autorizada. Os campos do evento (por exemplo, actor/papel, recurso, operação, instante UTC, resultado, contexto e correlação) continuam proposta técnica, não decisões de produto aprovadas individualmente. Não guardar conteúdo documental, tokens ou URLs assinadas; emissão de URL não prova leitura. A auditoria deve ser append-only para roles da aplicação e ter acesso restrito. Retenção definida após validação jurídica.

Testes obrigatórios: matriz RLS por role e owner; utilizador anónimo; tentativa de alterar `host_id`/`guest_id`; tentativa de obter nome legal/documentos pela API pública; enumeração de Storage; repetição e assinatura inválida de webhook; reserva concorrente; conclusão automática apesar de disputa aberta; payout sem retenção causada exclusivamente pela disputa; simulador isolado de produção; transições inválidas; tentativa de acesso cross-tenant. Executar somente em ambiente isolado autorizado.
