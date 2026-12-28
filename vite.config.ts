import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { cpSync, existsSync, mkdirSync } from 'node:fs';

function copyLipiStaticPlugin() {
  return {
    name: 'copy-lipi-static',
    buildStart() {
      const root = import.meta.dirname;
      const pubSkills = resolve(root, 'public/skills/lipi-notes');
      const pubNotes = resolve(root, 'public/notes');
      const srcSkill = resolve(root, 'skills/lipi-notes/SKILL.md');
      if (existsSync(srcSkill)) {
        mkdirSync(pubSkills, { recursive: true });
        cpSync(srcSkill, resolve(pubSkills, 'SKILL.md'));
      }
      const srcNotes = resolve(root, 'notes/dsa');
      const srcIdx = resolve(root, 'notes/index.json');
      if (existsSync(srcNotes)) {
        mkdirSync(pubNotes, { recursive: true });
        cpSync(srcNotes, resolve(pubNotes, 'dsa'), { recursive: true });
      }
      if (existsSync(srcIdx)) {
        mkdirSync(pubNotes, { recursive: true });
        cpSync(srcIdx, resolve(pubNotes, 'index.json'));
      }
    },
    transformIndexHtml: {
      order: 'pre' as const,
      handler(html: string, ctx: { server?: unknown }) {
        // Inject strict CSP only for production builds (Vite dev HMR injects an inline preamble)
        if (!ctx.server) {
          return html.replace(
            '</head>',
            `    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data: blob:; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self';" />\n  </head>`
          );
        }
        return html;
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), copyLipiStaticPlugin()],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
    },
  },
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/react') || id.includes('node_modules/zustand')) return 'react-vendor';
          if (id.includes('node_modules/lucide-react')) return 'icons';
          if (id.includes('node_modules/katex')) return 'math';
          if (id.includes('node_modules/pdf-lib') || id.includes('node_modules/fflate')) return 'pdf-export';
          return undefined;
        },
      },
    },
  },
  optimizeDeps: {
    exclude: ['pdfjs-dist'],
  },
});
