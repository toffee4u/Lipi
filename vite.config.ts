import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

function lipiHtmlPlugin() {
  return {
    name: 'lipi-html',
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
  plugins: [react(), lipiHtmlPlugin()],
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
