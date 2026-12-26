# Sessão 07 — 2026-12-26: Otimização Mobile/Desktop (PageSpeed CWV), Acessibilidade, Prontidão para IA (WebMCP) e GSC

## Diagnóstico Inicial (2026-12-26)
- **Conversões / Leads (14/12 a 26/12):** 1 novo cadastro real no Firebase Auth (`abdallahelsamman20@gmail.com`, 21/12) e 1 lead orgânico via `QuickLeadCapture` (`naguntdhann@gmail.com`, 26/12, origem `yandex.com / organic` em `/blog/cm-360-explained-guide/`). Stripe: 0 vendas pagas (43 sessões automatizadas de bot sem e-mail).
- **PageSpeed Insights Mobile (antes):** Desempenho `60` (FCP `1.1s`, LCP `4.7s`, CLS `0.684`, JS não usado `929 KiB`, Thread principal `2.1s`, Cache TTL `170 KiB`, 3 animações não compostas), Acessibilidade `92`, Práticas Recomendadas `92`, SEO `100`, Navegação Agêntica `0/3`.
- **Hostinger AI Readiness (antes):** `76/100` (18 aprovados, 2 parciais, 6 falhos).
- **GSC (4 ZIPs arquivados em `reports/gsc-export-2026-12-26/`):** `123` redirecionamentos sem barra final (canonicalização 301 normal), `12` URLs com query string corretamente canonicalizadas, `74` rastreadas mas não indexadas (maioria ainda com datas de rastreamento antigas Jun–Set 2026 antes do recrawl dos lotes 0–12), `2` excluídas por `noindex` (`/login/` intencional e `/author/...` antigo do WordPress já em `410 Gone`).

## Correções Executadas
1. **Desempenho & Core Web Vitals (LCP, CLS, Unused JS, Cache TTL, Source Maps):**
   - `src/components/AuthProvider.tsx`: inicialização sob demanda do Firebase Auth/Firestore apenas em rotas autenticadas ou quando há sessão salva (elimina ~570 KB de JS em páginas públicas).
   - `src/app/layout.tsx` & `src/components/AnalyticsLoader.tsx`: removido `<script async adsbygoogle.js>` bloqueante do `<head>` (mantida a meta tag `google-adsense-account`); GA4/GTM e AdSense carregam na primeira interação do usuário ou após estabilização do carregamento inicial.
   - `src/components/CookieConsentBanner.tsx`: layout compacto (não compete mais com o `<h1>` como elemento LCP no mobile), `role="dialog"` em `<div>` semântico e maior contraste.
   - `src/components/PartnerBanner.tsx`, `src/components/HomeAnimations.tsx`, `src/app/globals.css`, `src/app/page.tsx`: eliminadas as 3 animações não compostas (`badgePulse`, `gradientShift`, `livePulse`), corrigido CLS de `.home-scroll-reveal`, adicionado aspect-ratio responsivo `.partner-leaderboard-box` (`728/90` desktop, `320/50` mobile), adicionados `width={250} height={54}` no badge VibeRank, `content-visibility: auto` nas seções abaixo da dobra e `browserslist` moderno + `productionBrowserSourceMaps: true`.
   - `public/.htaccess`: adicionadas regras `mod_expires` + `Cache-Control: public, max-age=31536000, immutable` para JS/CSS/fontes/imagens (validado ao vivo em produção).
2. **Acessibilidade:**
   - `<label htmlFor="polling-rate-select">` associado ao `<select>` em `src/components/Converter.tsx`.
   - `<nav aria-label="Primary">` em `Navbar.tsx` e `<nav aria-label="Mobile">` em `BottomNav.tsx`.
   - Contraste WCAG AA reforçado em `--text-muted` (`#a3a3b2`), `--text-secondary` (`#c2c2ce`) e rótulos `Sponsored`.
   - Corrigidos os últimos links internos sem barra final (`/deals/`, `/advertise/`, `/login/`, `/dashboard/`).
3. **Prontidão para IA Hostinger (8/8 itens) & Navegação Agêntica:**
   - `src/components/WebMcpProvider.tsx`: registra ferramentas WebMCP (`convert_sensitivity`, `calculate_edpi_and_cm360`, `list_supported_games`) via `navigator.modelContext.registerTool`.
   - `public/.well-known/mcp/server-card.json`: MCP Server Card publicado em `application/json`.
   - `public/robots.txt`: adicionada diretiva `Content-Signal: ai-train=yes, search=yes, ai-input=yes`.
   - `public/llms.txt`: reformatado no padrão estrito `llmstxt.org` com links Markdown `- [Title](URL): Description`.
   - `public/homepage.md` & `public/.htaccess`: negociação de conteúdo `Accept: text/markdown` na home servindo `Content-Type: text/markdown` + `Vary: Accept` + cabeçalhos RFC 8288 `Link`.
   - `src/app/page.tsx` & `src/components/Footer.tsx`: schema `Organization` completo (`description`, `email`, `foundingDate`, `founder`, `contactPoint`) e link `mailto:support@dcprosens.com`.

## Verificação e Deploy
- `npm run build:full`: 794 páginas estáticas geradas, **`34 passaram, 0 falharam`**.
- Deploy concluído via Hostinger MCP em `dcprosens.com` e `app.dcprosens.com`.
- Validação ao vivo via `curl`: `Link` (RFC 8288), `Accept: text/markdown` (`200 OK`, `text/markdown`), `/.well-known/mcp/server-card.json` (`200 OK`), `Cache-Control: public, max-age=31536000, immutable`, e `/api/lib/secrets.php` (`403`).

## Onda 2 (26/12) — Auditoria Bing/GSC/GA4 + Correção Global de 28 Títulos Truncados & CTR Top 10
- **Arquivos organizados:** 7 CSVs do Bing e GA4 arquivados em `reports/analytics-bing-2026-12-26/`.
- **Causa raiz de queda de CTR encontrada:** `src/utils/seoText.ts` usava `TITLE_LIMIT = 48` e cortava em `: ` / meio de parênteses, gerando **28 `<title>` truncados** (`(1:1 |`, `(2026 |`, `& |`, `(18 Volumes`) e deletando palavras-chave de alto CTR (`Optical vs Laser`, `VCT Pro eDPI Guide`, `PC, DPI & Scope Guide`).
- **Correções aplicadas:**
  - `src/utils/seoText.ts`: `TITLE_LIMIT` elevado para `62`, limpeza automática de parênteses abertos e conectores/símbolos pendentes → **`28 → 0` títulos quebrados em todas as 794 páginas**.
  - `src/app/ebooks/[slug]/page.tsx`: limite elevado de `52` para `62` (corrige o título do produto principal `$39.99`).
  - Otimização de CTR nas páginas Top 10 sem cliques (Bing/GSC): `best-valorant-sensitivity-settings-2026`, `gaming-mouse-sensor-guide-optical-vs-laser-2026`, `speed-vs-control-mousepad-which-is-better`, `aim-training-routine-fps-games-2026`, `blood-strike-sensitivity-converter-guide`, `/sens-finder/[game]/` (`(Free 1:1)`), e `/dpi-analyzer/`.
- **Deploy + IndexNow:** republicado em `dcprosens.com` e `app.dcprosens.com`, títulos conferidos ao vivo via `curl`, e **792 URLs enviadas via IndexNow API + Bing Direct (`HTTP 200`)**.
