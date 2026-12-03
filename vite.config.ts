import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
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
      // Inline built CSS and JS into dist/index.html so the app boots in a single
      // document request without external CORS module script fetches.
      {
        name: 'inline-built-bundle',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const htmlPath = path.join(distDir, 'index.html');
          if (!fs.existsSync(htmlPath)) {
            return;
          }

          let html = fs.readFileSync(htmlPath, 'utf8');

          // Inline stylesheet links pointing to built /assets/*.css
          html = html.replace(
            /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'](\/?assets\/[^"']+\.css)["'][^>]*\/?>/gi,
            (match, href: string) => {
              const cssFile = path.join(distDir, href.replace(/^\//, ''));
              if (!fs.existsSync(cssFile)) {
                return match;
              }
              const css = fs
                .readFileSync(cssFile, 'utf8')
                .replace(/<\/(style)/gi, '<\\/$1');
              return `<style>${css}</style>`;
            }
          );

          // Remove modulepreload hints for inlined bundles
          html = html.replace(
            /<link\b[^>]*rel=["']modulepreload["'][^>]*href=["']\/?assets\/[^"']+["'][^>]*\/?>\s*/gi,
            ''
          );

          // Extract built /assets/*.js module scripts and inline them right before </body>
          // so #root and window.__frontlineBoot are already initialized.
          const inlinedScripts: string[] = [];
          html = html.replace(
            /<script\b[^>]*type=["']module["'][^>]*src=["'](\/?assets\/[^"']+\.js)["'][^>]*><\/script>\s*/gi,
            (match, src: string) => {
              const jsFile = path.join(distDir, src.replace(/^\//, ''));
              if (!fs.existsSync(jsFile)) {
                return match;
              }
              const js = fs
                .readFileSync(jsFile, 'utf8')
                .replace(/<\/(script)/gi, '<\\/$1');
              inlinedScripts.push(`<script type="module">${js}</script>`);
              return '';
            }
          );

          if (inlinedScripts.length > 0) {
            const bodyCloseIdx = html.lastIndexOf('</body>');
            const scriptBlock = `\n    ${inlinedScripts.join('\n    ')}\n  `;
            if (bodyCloseIdx !== -1) {
              html =
                html.slice(0, bodyCloseIdx) +
                scriptBlock +
                html.slice(bodyCloseIdx);
            } else {
              html += scriptBlock;
            }
          }

          fs.writeFileSync(htmlPath, html, 'utf8');

          // Also emit a clean 100% offline copy with external font links removed
          // so opening the downloaded HTML via file:// makes zero network requests.
          const offlineHtml = html.replace(
            /<link\b[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*\/?>\s*/gi,
            ''
          );
          fs.writeFileSync(
            path.join(distDir, 'frontline-1916-offline.html'),
            offlineHtml,
            'utf8'
          );
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    preview: {
      allowedHosts: true as const,
    },
  };
});
