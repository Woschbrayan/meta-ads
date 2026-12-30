# Wosch Software ADS — guia para reenviar à revisão da Meta

Sistema completo (em inglês) para gravar o screencast e passar no App Review:
login com Facebook Login for Business → seleção de portfólio, conta de anúncios e Página → relatórios → gestão de campanhas → engajamento de Página → saúde da API → exclusão de dados.

---

## 1. Por que foi recusado (resumo da análise)

| Item | Motivo da Meta | O que este sistema resolve |
|---|---|---|
| **5 permissões** + `pages_read_user_content` (nova) (pages_show_list, business_management, ads_read, pages_read_engagement, ads_management) | Caso de uso **aprovado**, mas o vídeo **não mostrou o fluxo completo** (login → concessão → uso → resultado). | Cada permissão tem uma tela própria, com o selo da permissão e o endpoint visíveis, e legendas em inglês na tela (*Review captions*). |
| **Marketing API Access Tier** | **Poucas chamadas** nos últimos 15 dias e **taxa de erro alta** nas últimas 500. | Todas as chamadas passam por um cliente que registra endpoint, status, código/subcódigo e `fbtrace_id` (sem token), **não repete erros permanentes**, usa `appsecret_proof` e tem a tela **API health**. O *auto-sync* gera chamadas reais e periódicas nos ativos conectados. |
| **Rascunho atual** | Contém Access Tier + `pages_manage_metadata` + `pages_messaging`, e **não** contém as 5 permissões recusadas. | Ver seção 5: remover as de Messenger (o app não as usa) e incluir as 5. |

---

## 2. Rodar localmente

Requer Node 20.12+.

```bash
cp .env.example .env
```

Preencha `META_APP_SECRET` (App settings → Basic) e `SESSION_SECRET` (qualquer texto longo aleatório). Para o login funcionar localmente, adicione também `http://localhost:3000/auth/facebook/callback` nos Valid OAuth Redirect URIs. Depois:

```bash
npm install
```

```bash
npm start
```

Abra http://localhost:3000. Para ligar as legendas do vídeo: http://localhost:3000/?review=1 (ou Settings → Review captions).

## 3. Servidor e deploy (meta.woschsoftware.com)

Servidor Hostinger `76.13.172.186`, app em `/root/projects/meta-ads`, rodando no PM2 (`meta-ads`, porta 3040) atrás do Nginx com HTTPS do Certbot. O acesso SSH é por chave (sem senha).

**Antes do primeiro deploy**

1. DNS: crie um registro **A** `meta` → `76.13.172.186`. Confira com `make dns`.
2. Abra `.env.production` e preencha:
   - `META_APP_SECRET`: developers.facebook.com → Wosch Software ADS → App settings → Basic → App secret.
   - `META_LOGIN_CONFIG_ID`: Facebook Login for Business → Configurations (passo 4.3).

**Primeira instalação** (código + .env + Nginx + SSL):

```bash
make setup
```

**No dia a dia**, depois de alterar algo aqui:

```bash
make deploy
```

Outros comandos: `make env` (envia o `.env.production` e recarrega), `make status`, `make logs`, `make restart`, `make backup` (baixa `data/` do servidor), `make ssh`, `make help`.

O `deploy` nunca envia nem apaga `data/` e `.env` do servidor: tokens e o histórico de chamadas da API ficam preservados.

## 4. Configurar o app na Meta (developers.facebook.com → Wosch Software ADS)

1. **App settings → Basic**
   - App domains: `meta.woschsoftware.com`
   - Privacy Policy URL: `https://meta.woschsoftware.com/privacy`
   - Terms of Service URL: `https://meta.woschsoftware.com/terms`
   - User data deletion → *Data deletion callback URL*: `https://meta.woschsoftware.com/meta/data-deletion`
   - Website (Add platform → Website): `https://meta.woschsoftware.com`
2. **Facebook Login for Business → Settings**
   - Valid OAuth Redirect URIs: `https://meta.woschsoftware.com/auth/facebook/callback`
   - Deauthorize callback URL: `https://meta.woschsoftware.com/meta/deauthorize`
3. **Facebook Login for Business → Configurations → Create**
   - Tipo de token: **User access token**
   - Ativos: Pages, Ad accounts, Business portfolio
   - Permissões: `ads_read`, `ads_management`, `business_management`, `pages_show_list`, `pages_read_engagement`, `pages_read_user_content`
   - Já criada: **Wosch-Meta-Dashboard** (ID `1670367601342462`), já configurada no `.env.production`
   - `pages_read_user_content` vem do caso de uso **Gerenciar tudo na sua Página**, que foi adicionado ao app
4. Ativos de teste: uma conta de anúncios com **pelo menos 1 campanha de teste** (pode estar pausada, com orçamento diário baixo) e uma Página com alguns posts. Sem campanha, o revisor não vê `ads_management` funcionando.

## 5. Corrigir o Marketing API Access Tier ANTES de reenviar

1. Publique o sistema e conecte suas contas reais (as autorizadas).
2. Use o sistema normalmente por **15 dias**: abrir relatórios, trocar período, ver campanhas, ad sets e Páginas. O `AUTO_SYNC_MINUTES` (padrão 60) atualiza os ativos conectados de forma periódica com chamadas reais de leitura.
3. Acompanhe a tela **API health**:
   - *Calls · last 15 days*: volume de chamadas.
   - *Error rate · last 500*: precisa ficar baixa (verde = até 5%).
   - *Errors by cause*: agrupa por código/subcódigo/endpoint, com o `fbtrace_id`, para corrigir a origem.
4. Os critérios exatos (volume mínimo e taxa de erro máxima) estão em https://developers.facebook.com/docs/marketing-api/access — confira os números atuais antes de pedir. Só peça o Access Tier quando os dois estiverem dentro do limite.
5. Erros mais comuns e o que fazer:
   - `190` token inválido/expirado → reconectar (o sistema marca o usuário e para de chamar com aquele token).
   - `200`/`10` permissão ausente → a permissão não foi concedida no login; use *Update access on Facebook* em Settings.
   - `100` parâmetro inválido → campo/ID errado; o log mostra o endpoint.
   - `17`/`4`/`80004` limite de taxa → o cliente não insiste nesses erros.

## 6. Montar o novo envio

Rascunho já ajustado no painel (23/11/2026), status "Não enviado":

- Incluídas: `ads_read`, `ads_management`, `business_management`, `pages_show_list`, `pages_read_engagement`, `pages_read_user_content`.
- Removidas: `pages_manage_metadata` e `pages_messaging` (o app não usa Messenger).
- **Marketing API Access Tier: removido deste envio.** Pedir separado depois, quando a taxa de erro do App ID inteiro estiver baixa. O app.upsevendigital.com.br usa o mesmo App ID e as chamadas dele também contam.

Falta antes de clicar em "Avançar": campanha de teste, vídeo e os textos abaixo em cada permissão.

### Textos para colar no formulário (em inglês)

**ads_read**
> Wosch Software ADS is a reporting and campaign management dashboard for advertisers and agencies. After logging in with Facebook Login for Business, the user selects a business portfolio and an ad account. We use ads_read to load the ad account details (GET /act_{id}), campaigns and ad sets (GET /act_{id}/campaigns, /{campaign-id}/adsets) and performance insights (GET /act_{id}/insights) such as amount spent, impressions, reach, clicks, CTR, CPC and CPM, shown on the Overview and Campaigns screens.
> Steps for the reviewer: 1) Open the app URL and click "Continue with Facebook". 2) Grant access to the test business portfolio, ad account and Page. 3) In Setup select the business portfolio, then the ad account. 4) The Overview screen shows the metrics and the daily chart; the Campaigns screen lists campaigns with their metrics.

**ads_management**
> We use ads_management only when the user clicks an action on the Campaigns screen: the Delivery switch pauses or activates a campaign or ad set (POST /{id} status=PAUSED|ACTIVE), and the pencil button edits a campaign daily budget (POST /{campaign-id} daily_budget). Each action asks for confirmation, then the app reads the object again from Meta and shows the new status. The user can open the campaign in Ads Manager to confirm the change.
> Steps for the reviewer: after selecting the ad account, open Campaigns, click the Delivery switch of the test campaign, confirm "Pause campaign", see the status change to Paused, then click "Ads Manager" to confirm it in Meta.

**business_management**
> After login, the app lists the business portfolios the user manages (GET /me/businesses). When the user selects a portfolio, the app loads its business assets: owned and client ad accounts (GET /{business-id}/owned_ad_accounts, /client_ad_accounts) and owned Pages (GET /{business-id}/owned_pages). These are shown in Setup (step 1 and 2) and on the Business assets screen, where the user chooses which ad account to report on.

**pages_show_list**
> In Setup step 3 and on the Pages screen the app lists the Facebook Pages the user manages (GET /me/accounts) so the user can choose which Page to analyze. The selected Page name is shown in the header.

**pages_read_engagement**
> On the Pages screen, for the selected Page, the app reads the Page details (name, category, about, followers_count, fan_count, picture, cover) with GET /{page-id}. These are shown in the Page header and in the Followers and Page likes cards, so advertisers can compare their organic audience with their paid results.

**pages_read_user_content**
> On the Pages screen, the app lists the selected Page's recent posts (GET /{page-id}/published_posts) with the total number of reactions, comments and shares of each post (reactions.summary, comments.summary, shares). Meta requires this permission for the posts edge because posts can contain content from other users. The app only shows aggregated counts and a link to the post; it does not store post content and does not read or store the identity of people who reacted or commented.

## 7. Roteiro do vídeo (um vídeo de ~4–5 min, enviado em cada permissão)

Regras: interface em inglês, legendas ligadas (`?review=1`), mouse visível, sem cortes no meio do login, resolução 1440×900 ou maior. Teste o roteiro inteiro antes, numa janela anônima.

| Tempo | O que fazer | Permissão mostrada |
|---|---|---|
| 0:00 | Janela anônima, abrir a URL pública. Mostrar a home **deslogada** e as permissões listadas. | — |
| 0:15 | Clicar **Continue with Facebook**. Fazer login no Facebook. Mostrar a tela da Meta escolhendo portfólio, contas de anúncios e Páginas e **todas as permissões**. Clicar em continuar. | Login for Business |
| 0:50 | De volta ao app em **Setup · Step 1**. Selecionar o portfólio empresarial. | business_management |
| 1:05 | **Step 2**: aparecem as contas do portfólio. Selecionar a conta de anúncios. | business_management, ads_read |
| 1:20 | **Step 3**: aparecem as Páginas. Selecionar a Página. Clicar **Open dashboard**. | pages_show_list |
| 1:35 | **Overview**: mostrar os KPIs, trocar o período (Last 7 days → Last 30 days), passar o mouse no gráfico, trocar a métrica. | ads_read |
| 2:10 | **Campaigns**: mostrar a lista com métricas, abrir **Ad sets** de uma campanha. | ads_read |
| 2:30 | Clicar o **switch Delivery** da campanha de teste → **Pause campaign** → mostrar toast e status *Paused*. | ads_management |
| 2:50 | Clicar **Ads Manager** → mostrar a campanha pausada no Gerenciador de Anúncios da Meta. Voltar. | ads_management |
| 3:10 | (Opcional) Editar o orçamento diário com o lápis e mostrar o valor novo; reativar a campanha. | ads_management |
| 3:30 | **Pages**: selecionar a Página, mostrar seguidores e curtidas da Página. | pages_show_list, pages_read_engagement |
| 3:45 | Rolar até **Recent posts**: mostrar os posts com reações, comentários e compartilhamentos; abrir um post com "Open ↗". | pages_read_user_content |
| 4:00 | **Business assets**: mostrar o portfólio, contas e Páginas do portfólio. | business_management |
| 4:20 | **Settings**: mostrar as permissões concedidas e o botão *Disconnect and delete my data*. | — |

No campo de notas de cada permissão, cite o minuto em que ela aparece (ex.: "ads_management is shown at 2:30–3:10").

## 8. Estrutura do projeto

```
server.js        OAuth (Login for Business), rotas /api, callbacks de exclusão, páginas legais
lib/graph.js     Cliente Graph/Marketing API com log, appsecret_proof e política de retentativa
lib/store.js     Armazenamento em arquivo, tokens criptografados (AES-256-GCM)
lib/legal.js     /privacy, /terms, /data-deletion
public/          Interface (HTML/CSS/JS sem build), logo e favicons da Wosch
Makefile         make deploy / setup / env / logs / status ...
ecosystem.config.cjs   Processo PM2 no servidor
deploy/          Config do Nginx para meta.woschsoftware.com
.env.production  Configuração de produção (não versionar)
data/            Criado em runtime (não versionar)
```
