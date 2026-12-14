# Sessão 02 — 21 a 22/11/2026: GTA VI, Stripe Fix, Extensão, App Android, `/match/`, GSC e Bing

## Resumo dos Pedidos
* Importar 10 artigos novos de GTA VI / The Game Awards 2026 removendo links externos e ajustando datas para 21/11/2026.
* Verificar cadastros no Firebase e tentativas de compra na Stripe; criar produto vendável imediato de GTA VI.
* Melhorar a Chrome Extension e o App Android (com novas capas de alto CTR), discutir ideia de app estilo Tinder gamer e publicar página `/match/`.
* Resolver erros de publicação na Play Console (`minSdkVersion`, tamanho do `.aab`, `versionCode`), rejeição `Yellow Argon` na Chrome Web Store e alertas do Google Search Console e Bing Webmaster Tools.

## Principais Ações Realizadas
* **10 Artigos GTA VI + Capas WebP (`e129e39`):** importação dos 10 artigos em `chunk-69.ts` + 10 capas WebP otimizadas.
* **Stripe & GTA VI Launch Bible PDF (`adf4ffc`, `a730364`):** correção crítica de `ui_mode` de `embedded` para `embedded_page` em `public/api/create-checkout-session.php` (verificado `HTTP 200` ao vivo) e geração do PDF de 11 páginas `DCPROSENS_Vol_2_GTA_VI_Pro_Aim_and_Controller_Field_Guide.pdf`.
* **Extensão Chrome v2.2.0 (`b09d19b`, `ffcfbdd`):** suporte a 87+ jogos, conversor 1:1 desbloqueado, capas promocionais de alto CTR e correção da política `Yellow Argon` (remoção de listas excessivas de palavras-chave na descrição da loja).
* **Página `/match/` (`4732c72`):** criação do *DCPROSENS Squad Match* (estilo Tinder para duos/squads de FPS e GTA VI) com backend PHP + Firestore (`public/api/match-profiles.php`) e links no Navbar/Footer.
* **App Android (`3097fd2`, `6ed080c`, `85ea720`):**
  * `minSdkVersion` atualizado de `22` → `24` (exigido pela Proteção Automática da Play Console).
  * Limpeza de `android-app/www/` (removidos `312 MB` duplicados de blog/ebooks, mantendo shell leve de `496 KB` já que o Capacitor carrega `https://app.dcprosens.com`) + ativação de R8 (`minifyEnabled true`, `shrinkResources true`, `proguard.map` embutido).
  * Tamanho do `.aab` reduzido de **`167 MB` → `12 MB`** e atualizado para **`versionCode 6` (`v1.0.5`)** em `android-app/store-assets/dcprosens-app-release-signed.aab`.
* **GSC & Bing (`6ed080c`):**
  * Verificação ao vivo de todas as 62 URLs `404` exportadas do GSC (49 já em `301`, 1 em `200`, 11 em `410` e ajuste da regra `^wp-.*\.php$` para `410` em `public/.htaccess`).
  * Encurtamento dos títulos das 5 páginas apontadas pelo Bing (`/ads/`, `/fps-calculator/`, `/mousepad-chart/`, `/psa-calculator/`, `/sens-finder/`) para `49–55` caracteres.
