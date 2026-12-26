# WHO AM I? — «مين أنا؟»

Arabic/English personality-quiz web app. Static site: no backend, no accounts, no tracking, no AI.

- 30 quizzes × 7 questions × 4 options = 210 questions, 840 options, 120 result types
- Every result renders a share card on `<canvas>` (1080×1350), shared through the Web Share API,
  WhatsApp, or a PNG download
- The card prints that quiz's own URL, so a shared card opens that exact quiz
- Arabic (RTL, Arabic-Indic numerals) and English (LTR, Latin numerals), mobile-first, dark/light
- Every result carries: «ترفيهي — مش تشخيص نفسي ولا طبي» / "Entertainment only — not a diagnosis"
- `drawCard` throws if the footer would fall outside the canvas, so a clipped legal line fails loudly

## Layout

```
content/*.json    quiz content (10 category files, 3 quizzes each)
src/              index.html template, styles.css, app.js, favicon.svg
build.mjs         validates content, writes dist/ (31 HTML pages, data bundle, sitemap)
og.png            social preview image (copied to dist/og/home.png)
dist/             build output — this is what gets deployed
```

## Build & deploy

```bash
node build.mjs
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... npx wrangler pages deploy dist --project-name=whoam-i --branch=main
```

Live: https://whoam-i-8mt.pages.dev

**Deploy model — deliberate, not an oversight.** The Pages project is a *direct upload*
project, so pushing to the repo does **not** deploy by itself. A deploy needs the
`wrangler pages deploy` command above with a Cloudflare API token that has
Account → Cloudflare Pages → Edit. To make pushes deploy automatically, either add a
GitHub Actions workflow that runs the same command with a `CLOUDFLARE_API_TOKEN` repo
secret, or move to a Git-connected Pages project — note that a new project gets a new
`*.pages.dev` domain, so existing shared links would change.

## Content rules (enforced by build.mjs)

- 3 quizzes per category, 7–15 questions each, 3–5 options each
- every option's weights must point at an existing result id
- every result must be the strongest answer of at least one option
- every text field must exist in both `ar` and `en`
