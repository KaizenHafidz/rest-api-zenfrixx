# ZENFRIX REST API

Developer: KaizenXyz & Febzz_Wibu

## Deploy to Vercel
1. Push/upload the contents of this folder to your GitHub repository.
2. Set Vercel **Root Directory** to `./` (repository root).
3. Framework Preset: Other. Leave Build Command and Output Directory empty.
4. Redeploy. If old behavior remains, redeploy with the build cache cleared.

## Verify after deployment
- `/api/health` — health status JSON.
- `/api/endpoints` — catalog JSON with `total` and `endpoints` array (195 entries).
- `/api/docs` — documentation summary.
- `/` — manga-themed dashboard.

The catalog contains 195 route definitions. The dashboard, health endpoint, endpoint catalog, text utilities, calculator, and random-number utility are implemented locally. Other routes return HTTP 501 until you connect a legitimate provider integration. The site uses a same-origin `/api` base, so it follows the deployment domain automatically. Set a custom domain in Vercel after deploying; the domain name alone does not create or host the backend.

## Branding
- Name: ZENFRIX REST API
- Developers: KaizenXyz and Febzz_Wibu
- Stylesheet: `public/neo-brutalist.css`
- Logo: supplied Cloudinary image URL in `public/index.html`
