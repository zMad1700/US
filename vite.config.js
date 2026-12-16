import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function walkFiles(dir, rootDir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, rootDir));
    } else {
      const rel = `/${path.relative(rootDir, full).replace(/\\/g, '/')}`;
      if (
        rel !== '/sw.js' &&
        rel !== '/precache-manifest.json' &&
        rel !== '/index.html' &&
        rel !== '/_headers'
      ) {
        results.push(rel);
      }
    }
  }
  return results;
}

function offlinePrecachePlugin() {
  return {
    name: 'our-archive-precache-manifest',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      if (!fs.existsSync(distDir)) return;
      const files = ['/', ...walkFiles(distDir, distDir)];
      fs.writeFileSync(
        path.join(distDir, 'precache-manifest.json'),
        JSON.stringify(Array.from(new Set(files)), null, 2)
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), offlinePrecachePlugin()],
});
