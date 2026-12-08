import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import type { Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isDev = process.argv.includes('--dev') || process.env.NODE_ENV === 'development';
const port = Number(process.env.PORT) || 3000;
const distDir = path.resolve(__dirname, 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');
const distVersionPath = path.join(distDir, 'version.json');

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  const httpServer = http.createServer(app);

  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({ ok: true, status: 'healthy', mode: isDev ? 'dev' : 'prod' });
  });

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const enableHmr = process.env.ENABLE_HMR === 'true' && process.env.DISABLE_HMR !== 'true';
    const vite = await createViteServer({
      plugins: enableHmr
        ? []
        : [
            {
              name: 'disable-vite-client-ws',
              enforce: 'post',
              transform(code: string, id: string) {
                const cleanId = id.split('?')[0].replace(/\\/g, '/');
                if (!cleanId.endsWith('/vite/dist/client/client.mjs')) return null;
                if (!code.includes('createWebSocketModuleRunnerTransport')) return null;
                const patched = code
                  .replace(
                    /const createWebSocketModuleRunnerTransport = \([^)]*\) => \{[\s\S]*?\n\};/,
                    'const createWebSocketModuleRunnerTransport = () => ({\n  async connect() {},\n  async disconnect() {},\n  send() {}\n});'
                  )
                  .replace(
                    'setupForwardConsoleHandler(transport, forwardConsole);',
                    '/* Forward console disabled without HMR WebSocket */'
                  );
                return { code: patched, map: null };
              },
            },
          ],
      server: {
        middlewareMode: true,
        hmr: enableHmr ? { server: httpServer } : false,
        ws: enableHmr ? { server: httpServer } : false,
        watch: enableHmr ? {} : null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.get('/version.json', (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      if (fs.existsSync(distVersionPath)) {
        res.sendFile(distVersionPath);
        return;
      }
      res.status(200).json({
        version: process.env.BUILD_VERSION || '0.9.0-beta',
        builtAt: new Date().toISOString(),
      });
    });

    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '1d',
        setHeaders(res, filePath) {
          if (
            filePath.endsWith('.html') ||
            filePath.endsWith('sw.js') ||
            filePath.endsWith('version.json') ||
            filePath.endsWith('manifest.webmanifest') ||
            filePath.endsWith('manifest.json')
          ) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      })
    );

    app.get('*', (_req: Request, res: Response) => {
      if (fs.existsSync(indexHtmlPath)) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.sendFile(indexHtmlPath);
        return;
      }
      res.status(503).send('Application bundle not found. Run npm run build first.');
    });
  }

  const server = httpServer.listen(port, '0.0.0.0', () => {
    console.log(`[server] Velvera listening on http://0.0.0.0:${port} (${isDev ? 'dev' : 'prod'})`);
  });

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('[server] Fatal startup error:', err);
  process.exit(1);
});
