import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { initDatabase } from './server/db.ts';
import { createApp } from './server/app.ts';
import { assertProductionSecurityConfiguration } from './server/security.ts';

// Keep one Express application instance for Render and serverless hosts.
// On Vercel, the platform invokes the exported app and owns the request lifecycle;
// on Render/local Node, this file also starts the HTTP listener.
assertProductionSecurityConfiguration();
const db = initDatabase();
const app = createApp(db);
const PORT = Number(process.env.PORT || 3000);

function attachProductionAssets() {
  const distPath = path.resolve(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

if (process.env.NODE_ENV === 'production') {
  attachProductionAssets();
  if (process.env.VERCEL !== '1') {
    app.listen(PORT, '0.0.0.0', () => {
      console.log('ProofPath AI Enterprise running on http://0.0.0.0:' + PORT);
    });
  }
} else {
  void createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  }).then((vite) => {
    app.use(vite.middlewares);
    app.listen(PORT, '0.0.0.0', () => {
      console.log('ProofPath AI Enterprise running on http://0.0.0.0:' + PORT);
    });
  }).catch((err) => {
    console.error('Failed to start ProofPath AI development server:', err);
    process.exit(1);
  });
}

export default app;
