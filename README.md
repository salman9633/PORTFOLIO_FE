# Salman Faris portfolio

Run `npm ci` and `npm run dev` for development. Use `npm run build` and `npm start` for a local static preview at http://localhost:4173 (Python 3 required for the preview).

Set `SITE_URL` to your full public origin, including https, before running the production build. Vercel production domains are detected automatically. With neither configured, metadata uses the local preview address. Rebuild when the domain changes.

Deploy the contents of `out/` at the domain root and configure the static host to return `404.html` with HTTP status 404 for missing paths. The sitemap lists the single homepage because the navigation links are section fragments.

Profile information and performance figures live in `lib/data.ts`. The social preview is `public/social.png`. The contact card is exported from `app/Salman-Faris.vcf/route.ts`.

## Frontend state and API requests

The activity widget stores public GitHub and GitLab fields and the portfolio summary in IndexedDB for one hour. Calendar and authenticated project totals come from the backend. Previously saved data can be marked cached during an outage for up to seven hours from fetch. No access token is required in the frontend.

Set `NEXT_PUBLIC_API_URL=http://localhost:8800` in `.env.local` for local backend development. The default backend is https://salmanfarisdevportfolio-api.onrender.com. The client appends `/api/` and sends cookies on visitor and chat requests. With an explicitly empty NEXT_PUBLIC_API_URL, the activity widget uses only anonymous public APIs and chat answers questions locally.

- `store/` creates a Redux Toolkit store per provider and exports typed React hooks.
- `services/api.ts` defines all backend endpoints in one RTK Query API. Add new endpoints here and export their generated hooks. The streamed message mutation parses server-sent events and dispatches text into the chat slice.
- `features/chat/` contains the chat UI, Redux slice, session logic, and local answers.
- `features/github/` renders public activity. Shared UI and other portfolio sections remain in `components/`.

GitHub activity refreshes every 15 minutes while the page is focused and on reconnect. Unused results stay in memory for 15 minutes. Chat status is reused for 30 seconds on reopen, with a manual retry. Server history initializes the current session and is discarded from the query cache when unused. Only local chat persists its last 40 messages in browser storage, with a 90-day expiry. The Redux store itself is never persisted.

## Search visibility

The public homepage includes ProfilePage JSON-LD, and /llms.txt is an optional Markdown guide generated from lib/data.ts. The wildcard robots.txt rule allows search crawlers including OAI-SearchBot. No AI API key or model training is needed for web search.

After deployment, verify the permanent public domain serves /, /robots.txt, /sitemap.xml and /llms.txt without login or bot challenges. Check the canonical and sitemap URLs against that domain. Avoid submitting a temporary preview URL. A local build cannot verify external indexing.
