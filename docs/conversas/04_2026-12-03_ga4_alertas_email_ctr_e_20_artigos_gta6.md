# Sessão 04 — 03/12/2026: Correção GA4, Automação de Alertas por E-mail, CTR e 20 Artigos GTA VI

## Resumo dos Pedidos
* Analisar 8 prints e 5 arquivos exportados do Google Analytics 4 e Google Search Console (`03/12/2026`).
* Verificar Stripe/Firebase desde 25/11.
* Consertar medição do GA4 + criar eventos com atribuição de origem para leads e vendas.
* Criar automação para enviar alerta instantâneo por e-mail para `support@dcprosens.com` sempre que entrar lead, cadastro ou tentativa/confirmação de pagamento.
* Reescrever também os 20 artigos antigos repetidos de GTA VI (`chunk-27` a `chunk-30`) antes de solicitar revisão no AdSense.

## Diagnóstico Encontrado
* **Queda aparente no GA4 em 20/nov era bug de medição (não queda no Google):**
  1. CSP em `public/.htaccess` bloqueava endpoints regionais (`region1.google-analytics.com`).
  2. Consent Mode v2 bloqueava `analytics_storage: 'denied'` globalmente (incluindo Brasil e EUA) até o clique no banner.
* **Search Console (`29/11`):** 123 redirecionamentos `301`, 12 páginas alternativas com canônica (`?game=...`) e 47 rastreadas não indexadas — sem penalidade. Encontrado link interno `/?game=...` em `src/app/pros/[slug]/page.tsx`.
* **CTR Top 10–18:** 5 páginas já ranqueando bem (ex.: `mouse-grip-style-guide-palm-claw-fingertip` na pos. `8,57` com 142 impressões e `mousepad-chart` na pos. `10,0`) estavam com `0%` CTR.

## Ações Concluídas (`e6de901`)
* **GA4 & Atribuição (`public/.htaccess`, `AnalyticsLoader.tsx`, `analytics.ts`):**
  * CSP atualizada com `https://*.google-analytics.com`, `https://*.analytics.google.com` e `https://www.googletagmanager.com`.
  * Consent Mode v2 configurado com `denied` apenas para EEA/UK/CH e `granted` fora da Europa + carregamento direto de `gtag/js?id=G-Y4EJZ062FD`.
  * Atribuição persistente (`utm_source`, `utm_medium`, `utm_campaign`, `referrer`, `landing_page`, `traffic_channel`) anexada aos eventos `generate_lead`, `sign_up`, `begin_checkout` e `purchase` (com valor e moeda em `dashboard` e `ebooks/download`).
* **Automação de Alertas por E-mail (`support@dcprosens.com`):**
  * Criado `public/api/lib/notify-owner.php` (protegido por `403` externo, usa Hostinger Mail API + fallback `@mail()`).
  * Integrado em `lead.php`, `notify-me.php`, `welcome-email.php`, `match-profiles.php`, `create-checkout-session.php` (grava UTMs no `metadata` da Stripe) e `stripe-webhook.php` (`checkout.session.completed`, `checkout.session.expired`, `payment_intent.payment_failed`, `invoice.payment_failed`).
* **SEO & 20 Artigos GTA VI:**
  * Link `/?game=` em `src/app/pros/[slug]/page.tsx` trocado para `/sens-finder/${pro.gameId}/`.
  * Títulos e descrições de alto CTR aplicados nas 5 páginas Top 10–18.
  * 20 artigos de `chunk-27.ts` a `chunk-30.ts` reescritos do zero (sobreposição máxima caiu de **89% → 18,03%**).
* Build (`34/34 PASS`), PHP lint (`19/19 OK`), deploy Hostinger (`dcprosens.com` + `app.dcprosens.com`), GitHub push e IndexNow (792 URLs `HTTP 200`).
