# Salman Faris portfolio

Run `npm ci` and `npm run dev` for development. Use `npm run build` and `npm start` for a local static preview at http://localhost:4173 (Python 3 required for the preview).

Set `SITE_URL` to your full public origin, including https, before running the production build. Vercel production domains are detected automatically. With neither configured, metadata uses the local preview address. Rebuild when the domain changes.

Deploy the contents of `out/` at the domain root and configure the static host to return `404.html` with HTTP status 404 for missing paths. The sitemap lists the single homepage because the navigation links are section fragments.

Profile information and performance figures live in `lib/data.ts`. The social preview is `public/social.png`. The contact card is exported from `app/Salman-Faris.vcf/route.ts`.

## Search visibility

The public homepage includes ProfilePage JSON-LD, and /llms.txt is an optional Markdown guide generated from lib/data.ts. The wildcard robots.txt rule allows search crawlers including OAI-SearchBot. No AI API key or model training is needed for web search.

After deployment, verify the permanent public domain serves /, /robots.txt, /sitemap.xml and /llms.txt without login or bot challenges. Check the canonical and sitemap URLs against that domain. Avoid submitting a temporary preview URL. A local build cannot verify external indexing.
