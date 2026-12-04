# WanderWays on Vercel Services

Import the repository root (./) and select Services. Do not import client/server as separate projects. The root vercel.json declares client (Vite static frontend) and server (Express backend).

Public routing: /api and /api/* go to server. Other paths go to client; extensionless frontend routes fall back to index.html. API paths retain their /api prefix.

Bindings: none. The static React app calls the public same-origin /api from the browser. Neither service makes server-side HTTP calls to another service. Runtime-only binding variables must not be placed in browser code or Vite build variables.

Set private environment variables in Vercel before deploying:

- NODE_ENV=production
- MONGODB_URI: this application's existing private Atlas URI
- JWT_SECRET: this application's private signing secret, at least 32 characters
- CLIENT_URL: exact production HTTPS origin, with no trailing slash (update if Vercel assigns a different domain)
- TRUST_PROXY=1 for the Vercel proxy; verify client IP handling on the hosted deployment

Leave VITE_API_URL unset to use same-origin requests. Allow hosting connections in the correct Atlas project's IP access list. Never commit .env or paste private values into source. This application keeps its existing dedicated database namespace.

The explicit server/vercel.js entry connects MongoDB before serving requests and exports the Express app without mounting the separately built frontend. Existing local/Render startup remains available.

After deployment, open /api/health, verify login/logout and refresh a nested frontend URL. A successful local build/test is not a claim of hosted acceptance.

If a repository is missing from Import Git Repository, choose Configure GitHub App and grant the Vercel GitHub installation access to that repository (or all intended repositories). Then return and refresh/search by repository name.

References: https://vercel.com/docs/services and https://vercel.com/docs/services/routing
