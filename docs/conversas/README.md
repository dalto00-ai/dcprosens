# Histórico de Conversas e Evolução — DCPROSENS

Este diretório registra cronologicamente todas as sessões de trabalho, auditorias, decisões técnicas, deploys e pendências do projeto **DCPROSENS** (`dcprosens.com` e `app.dcprosens.com`), facilitando retomar o contexto rapidamente em qualquer nova conversa.

## Índice Cronológico

| Sessão | Período | Principais Entregas | Commits |
| :--- | :--- | :--- | :--- |
| [01 — Auditoria 360, 100 Artigos & AdSense](01_2026-11-15_a_11-16_auditoria_adsense_e_conteudo.md) | 15–16/11/2026 | Auditoria SEO/GEO/AEO/E-E-A-T, importação de 100 artigos + WebP, enriquecimento de `/deals/`, restauração do AdSense e integração inicial do AdsKeeper (posteriormente removida). | `dab0287`..`15a4ca7` |
| [02 — GTA VI, Extensão v2.2, App Android v1.0.5, Match & GSC/Bing](02_2026-11-21_a_11-22_gta6_extensao_app_match_gsc_bing.md) | 21–22/11/2026 | 10 artigos GTA VI/TGA 2026, correção Stripe `embedded_page`, PDF GTA VI Launch Bible (11 págs.), página `/match/`, Extensão Chrome v2.2.0 (Yellow Argon corrigido), Android `.aab` `167 MB → 12 MB` (`versionCode 6`, `minSdk 24`, R8), auditoria GSC 404/301 e títulos Bing. | `e129e39`..`85ea720` |
| [03 — Mega Auditoria AdSense & Reescrita dos 100 Artigos](03_2026-11-25_mega_auditoria_adsense_e_100_artigos.md) | 25/11/2026 | Remoção completa de AdsKeeper e restos de Adsterra (mantendo `PartnerBanner`), `ads.txt` limpo só com AdSense, liberação 100% gratuita das 7 calculadoras + Widget, enriquecimento de `/dpi-guide/freefire/` (639 palavras) e reescrita única em lotes dos 100 artigos clonados (`chunk-61` a `chunk-69`). | `7efc238` |
| [04 — Correção GA4, Alertas por E-mail, CTR Top 10 & 20 Artigos GTA VI](04_2026-12-03_ga4_alertas_email_ctr_e_20_artigos_gta6.md) | 03/12/2026 | Correção CSP (`*.google-analytics.com`), Consent Mode regional (EEA/UK), eventos GA4 com atribuição UTM/referrer, automação de alertas instantâneos para `support@dcprosens.com` em 6 endpoints PHP, remoção do link `/?game=`, títulos de alto CTR e reescrita dos 20 artigos repetidos de GTA VI (`chunk-27` a `chunk-30`). | `e6de901` |
| [05 — Organização da Raiz & Status Atual](05_2026-12-14_organizacao_raiz_e_status_atual.md) | 14/12/2026 | Limpeza da pasta raiz (arquivos GSC/GA4 movidos para `reports/`), criação deste arquivo de histórico em `docs/conversas/` e checagem de vendas (Stripe), cadastros (Firebase) e e-mails (Hostinger) entre 03/12 e 14/12. | Atual |

## Arquitetura & Contas de Referência
* **Domínios em produção (Hostinger):** `https://dcprosens.com` e `https://app.dcprosens.com` (`794` páginas estáticas, `792` URLs no sitemap).
* **Repositório GitHub:** `dalto00-ai/dcprosens` (branch `main`).
* **Firebase:** projeto `dcprosens-saas` (Auth + Firestore: `users`, `leads`, `waitlist`, `match_profiles`, `reviews`, `leaderboard`).
* **Stripe:** conta `DC SYSTEM PAYMENT` (`acct_1U0O1SAfpR8FLwwP`, compartilhada entre DCPROSENS, DCSpeedTest e outros projetos).
* **Google AdSense:** `ca-pub-1743865545749571`.
* **Google Analytics 4 / GTM:** `G-Y4EJZ062FD` / `GTM-PLJ3LS29`.
* **Chrome Web Store:** `hamlcadjopefnhcebjafcllomlphapbc`.
* **Google Play Store:** `com.dcprosens.app` (último bundle em `android-app/store-assets/dcprosens-app-release-signed.aab`, `versionCode 6`, `v1.0.5`, `12 MB`).
