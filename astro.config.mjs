import { defineConfig } from 'astro/config';
import safeMarkdown from './src/lib/safe-markdown.mjs';

export default defineConfig({
  site: process.env.PAGES_SITE_URL || undefined,
  base: process.env.PAGES_BASE_PATH || '/',
  trailingSlash: 'always',
  server: { host: '127.0.0.1' },
  devToolbar: { enabled: false },
  markdown: { syntaxHighlight: false, remarkPlugins: [safeMarkdown] },
  vite: { server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/workspace/**'] } } },
});
