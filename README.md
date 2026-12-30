# ZENFRIX REST API

Developer: Kaizen & Febzz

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

The catalog contains 195 route definitions. Some listed routes require external provider integrations and return HTTP 501 until those providers are configured; they are not all live integrations yet.
