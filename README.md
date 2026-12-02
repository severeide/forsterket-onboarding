# Forsterket onboarding — nettside

Statisk nettside (ren HTML/CSS/JS, ingen bygg). Hostes på **GitHub Pages**.

## Struktur
- `index.html` — nøytral landingsside (velger spor)
- `arbeidsgiver.html` — arbeidsgiversporet
- `kandidat.html` — jobbsøkersporet
- `assets/` — css + js
- `*.pdf` / `*.pptx` / `*-maler.zip` — nedlastbare maler (lenkes fra sidene)
- `CNAME` — custom domain (`forsterketonboarding.no`)
- `.nojekyll` — slår av Jekyll-prosessering på GitHub Pages

Alle lenker i HTML-en er **relative** — siden serveres korrekt fra rot, uten `base-href`.

## Førstegangs-deploy (GitHub Pages)
1. Opprett repo (f.eks. `forsterket-onboarding`), og push alt innholdet her til `main` (`index.html` i rot).
2. **Settings → Pages:** Source = *Deploy from a branch*, Branch = `main` / `/ (root)`.
3. **Custom domain:** `forsterketonboarding.no` (CNAME-fila ligger allerede ved).
4. **DNS hos registrar (Domeneshop i dag):**
   - Apex (`@`): fire A-records →
     ```
     185.199.108.153
     185.199.109.153
     185.199.110.153
     185.199.111.153
     ```
   - `www`: CNAME → `<ghbruker>.github.io`
   - *(Verifiser IP-ene mot GitHub Pages-dokumentasjonen — de endres sjelden, men sjekk.)*
5. Når DNS har forplantet seg: huk av **Enforce HTTPS** (GitHub provisjonerer sertifikat automatisk).

> Public repo = Pages gratis. Vil du ha repoet **privat**, krever Pages betalt GitHub-plan — da er Cloudflare Pages gratis fra private repo i stedet.

## Oppdatere siden
Rediger filene → `commit` + `push` til `main` → Pages deployer automatisk (minutter).

## Senere
- **Nav overtar domenet** (via Telenor/Nav IT): samme DNS-records gjenskapes hos ny registrar — Pages står i ro.
- **CDN/caching/analytics:** legg Cloudflare foran GitHub Pages uten å endre repoet.
- Oppdater eksterne lenker som fortsatt peker på `plgeiendom.no/test2` (f.eks. i PowerPoint-malene) til `forsterketonboarding.no`.
