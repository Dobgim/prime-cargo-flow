import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Runs the Vercel-style functions in /api during `npm run dev`, so the site
 * works locally exactly as on Vercel. Server variables come from .env.local.
 */
function devApi(): Plugin {
  return {
    name: 'dev-api',
    configureServer(server: ViteDevServer) {
      for (const [k, v] of Object.entries(loadEnv(server.config.mode, process.cwd(), ''))) {
        process.env[k] ??= v;
      }
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const m = /^\/api\/([a-z-]+)$/.exec(url.pathname);
        if (!m) return next();
        try {
          const mod = await server.ssrLoadModule(`/api/${m[1]}.js`);
          let raw = '';
          for await (const chunk of req) raw += chunk;
          const vreq = Object.assign(req, {
            query: Object.fromEntries(url.searchParams),
            body: raw ? JSON.parse(raw) : undefined,
          });
          const vres = Object.assign(res, {
            status(code: number) {
              res.statusCode = code;
              return vres;
            },
            json(data: unknown) {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(data));
              return vres;
            },
          });
          await mod.default(vreq, vres);
        } catch (err) {
          server.config.logger.error(String(err));
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'Server error' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devApi()],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) return 'motion';
          if (id.includes('react')) return 'react';
          return undefined;
        },
      },
    },
  },
});
