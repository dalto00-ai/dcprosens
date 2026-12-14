# Sessão 06 — 14/12/2026: Auditoria Completa, Lotes 0 a 12 (AdSense 21/12 + SEO + Motor de Vendas `dcprosens-20`)

**Data:** 14/12/2026  
**Objetivo:** Resolver definitivamente a recusa do Google AdSense (*Conteúdo de baixo valor*, próxima revisão em **21/12/2026**), destravar o Google Search Console mantendo intactos o Bing (**110 cliques / 4.254 impressões / CTR 2,59% em 7 dias**) e as `/web-stories/` (**3 páginas AMP válidas, 0 erros**), e ativar monetização limpa com o novo Tracking ID dedicado **`dcprosens-20`**.

---

## 1. Diagnóstico Inicial (14/12/2026)
- **Relatórios arquivados:** 7 arquivos exportados (GSC Performance 7d, 3 Coverage Drilldowns, Bing Keyword/Overview/FailingUrls) organizados em `reports/gsc-ga4-bing-export-2026-12-14/`.
- **Causas raiz encontradas nos 570 artigos:**
  1. **70 posts principais (`chunk-01` a `chunk-06`)** — incluindo 23 das 31 páginas que o Google já mostrava — tinham um bloco clonado de 3.427 caracteres (`Mathematical Mechanics & Engine Formulas` + FAQ genérico).
  2. **15 posts (`chunk-32` a `chunk-34`)** tinham um bloco clonado de 7.916 caracteres (seções 6–10) + LaTeX `$...$` cru + títulos de 95–108 chars.
  3. **116 posts (`chunk-37` a `chunk-59`)** usavam o template clonado `"First-Hand Lab Telemetry"` com `</div>` quebrado e links Markdown `[...](http)` dentro de `summary` e `faqs`.
  4. **62 posts curtos (`< 400` palavras)** em `chunk-10`, `15`, `17–22`, `26`, `61`.
  5. **Poluição promocional por artigo:** 14 imagens `/partners/` + 8 menções `"Advertise With Us"` por página de blog.
  6. **Links Amazon** ainda usando `dcoutlier-20` (187 links) e 12 `amzn.to` legados.

---

## 2. Execução Completa (Lotes 0 a 12)
- **Lote 0:** Limpeza visual para AdSense (`SiteChrome.tsx` e `src/app/blog/[slug]/page.tsx` → `0` `/partners/` e `0` `"Advertise With Us"` nos artigos), correção dos 9 títulos/excerpts `2027` → `2026` (`chunk-65`, `67`, `68`) e 4 blocos `**markdown**` crus (`chunk-01`, `69`).
- **Lotes 1A + 1B (`1e74b02`):** Reescrita dos 78 artigos principais (`chunk-01` a `chunk-06`), zerando os 70 blocos duplicados (overlap máx. **2,03%**) + deploy intermediário na Hostinger.
- **Lotes 2 a 5 (`1b71928`):** Reescrita completa de 90 artigos (`chunk-32..34` e `chunk-37..51`).
- **Lotes 6 e 7 (`09cf6c9`):** Reescrita dos 41 últimos clones (`chunk-52..59`), zerando **100% dos 200 artigos duplicados (8.911 → 0 pares `>= 45%`)**.
- **Lotes 8 e 9 (`4db56aa`):** Expansão de todos os 62 artigos curtos (`chunk-10`, `15`, `17–22`, `26`, `61`) para `625–768+` palavras, incluindo páginas com tráfego ativo no Bing (`Blood Strike`, `Sea of Thieves`, `Marathon`, `ZOWIE x donk`, `Mouse Spin-Out`, `Windows 11 DPC Latency`).
- **Lote 10 (`bca40dc`):** Padronização dos 80 títulos e descrições restantes across 15 chunks (`0` títulos `>62c`/`<35c`, `0` descrições `>165c`/`<110c`/`...`).
- **Lote 11:**
  - **100% dos links Amazon migrados para `dcprosens-20`** (`0` `dcoutlier-20`, `0` `amzn.to`, **1.861 ocorrências de `dcprosens-20`** no build final `out/`).
  - Cards contextuais de hardware (`affiliates.ts` + `blog/[slug]/page.tsx`) em 5 categorias (mouse, mousepad/vidro, teclado Rapid Trigger, controle, áudio/IEM).
  - Tracking GA4 automático global em `AnalyticsLoader.tsx` (`affiliate_click` com `affiliate_tag: "dcprosens-20"` + `select_promotion` com atribuição completa de origem/canal).
  - `QuickLeadCapture.tsx` + CTA pós-cálculo em `Converter.tsx` integrados ao `public/api/lead.php` (Firestore + GA4 `generate_lead` + alerta imediato para `support@dcprosens.com`).
- **Lote 12:** Auditoria final nos 570 artigos (**0 duplicados, máx. 11,68%; 0 thin `<400w`; 0 `2027`; 0 Markdown cru**), `php -l` (**19/19 OK**), `npm run build:full` (**794/794 páginas, 34/34 passaram**), deploy na Hostinger (`dcprosens.com` e `app.dcprosens.com`), push no GitHub e ping IndexNow.
