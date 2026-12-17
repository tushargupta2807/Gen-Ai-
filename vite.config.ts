import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

function resolvePublicSupabaseUrl(raw?: string): string {
  const v = (raw || '').trim().replace(/^["']|["']$/g, '');
  if (!v || v.startsWith('sb_') || v.toLowerCase().includes('my_supabase')) {
    return '';
  }
  if (/^[a-z0-9]{16,32}$/i.test(v)) {
    return `https://${v}.supabase.co`;
  }
  try {
    const parsed = new URL(v);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin;
    }
  } catch {
    // ignore malformed URL
  }
  return '';
}

function resolvePublishableKey(candidates: Array<string | undefined>): string {
  for (const raw of candidates) {
    const v = (raw || '').trim().replace(/^["']|["']$/g, '');
    if (
      !v ||
      v.startsWith('sb_secret_') ||
      v.toLowerCase().includes('my_supabase') ||
      v.toLowerCase().includes('your_supabase')
    ) {
      continue;
    }
    return v;
  }
  return '';
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  const publicSupabaseUrl =
    resolvePublicSupabaseUrl(env.VITE_SUPABASE_URL) ||
    resolvePublicSupabaseUrl(env.SUPABASE_URL) ||
    'https://kzbbrgjrnxasxkdvvcui.supabase.co';
  const publicSupabaseKey = resolvePublishableKey([
    env.VITE_SUPABASE_PUBLISHABLE_KEY,
    env.VITE_SUPABASE_ANON_KEY,
    env.SUPABASE_PUBLISHABLE_KEY,
    env.SUPABASE_ANON_KEY,
  ]);

  return {
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(publicSupabaseUrl),
      'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify(publicSupabaseKey),
    },
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
