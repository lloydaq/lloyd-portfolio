/// <reference types="vitest/config" />
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** The deployed site. SITE_URL overrides it (e.g. for a custom domain); SITE_URL="" leaves the tags out. */
const DEFAULT_SITE_URL = 'https://lloyd-portfolio-sand.vercel.app';

/** Canonical, og:url and og:image must be absolute URLs, so they are built from the site URL. */
function absoluteSeo(): Plugin {
  const site = (process.env.SITE_URL ?? DEFAULT_SITE_URL).replace(/\/+$/, '');
  return {
    name: 'absolute-seo',
    transformIndexHtml(html, ctx) {
      if (!site) return html.replace('<!--seo:absolute-->', '');
      const path = ctx.path.replace(/index\.html$/, '');
      const url = `${site}${path}`;
      const tags = [
        `<link rel="canonical" href="${url}" />`,
        `<meta property="og:url" content="${url}" />`,
        `<meta property="og:image" content="${site}/og.jpg" />`,
        `<meta property="og:image:alt" content="A samurai in black armour on red, with the name Lloyd Dsouza and the words AI/ML engineering student" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
      ].join('\n    ');
      return html.replace('<!--seo:absolute-->', tags);
    },
  };
}

/**
 * How a built page starts. The first screen is already in its HTML (scripts/prerender.mjs), so
 * on arrival from elsewhere the words and their fonts load alone, and the script follows the
 * first paint (every link there works without it). Coming from another
 * page of this site, or to a #section, the script blocks rendering instead, so a cross-page
 * view transition (or the jump) has the finished page to work with.
 */
function entryAndFonts(): Plugin {
  return {
    name: 'entry-and-fonts',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const entry = /<script type="module" crossorigin src="([^"]+)"><\/script>/;
        const src = entry.exec(html)?.[1];
        if (!src) throw new Error(`${ctx.path}: entry script not found`);
        // The faces on every first screen.
        const fonts = Object.keys(ctx.bundle)
          .filter((f) => /\/(fraunces-black|fraunces-title|inter-tight)-(?!latin)[^/]*\.woff2$/.test(f))
          .map((f) => `<link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin />`)
          .join('\n    ');
        // Vite's preloads for the script's chunks would compete with the first paint: they are
        // added with the script instead.
        const preload = /\s*<link rel="modulepreload" crossorigin href="([^"]+)">/g;
        const chunks = [...html.matchAll(preload)].map((m) => m[1]);
        // Ahead of the fonts, which would otherwise take the first connections.
        const sheet = /\s*<link rel="stylesheet"[^>]*>/g;
        const sheets = (html.match(sheet) ?? []).map((l) => l.trim()).join('\n    ');
        // Inline, because an opt-in that arrives with the stylesheet can be too late for the page's
        // first frame, and the browser then drops the transition.
        const start = `<style>@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }</style>
    ${sheets}
    ${fonts}
    <script>
      (function () {
        var n = window.navigation;
        function start(block) {
          ${JSON.stringify(chunks)}.forEach(function (href) {
            var l = document.createElement('link');
            l.rel = 'modulepreload';
            l.crossOrigin = '';
            l.href = href;
            document.head.append(l);
          });
          var s = document.createElement('script');
          s.type = 'module';
          s.crossOrigin = '';
          s.src = '${src}';
          if (block) s.setAttribute('blocking', 'render');
          document.head.append(s);
        }
        addEventListener('click', function (e) {
          var b = e.target.closest && e.target.closest('button'), live = document.getElementById('root').dataset.live;
          if (b && !live) window.__early = 'button.' + b.className.split(' ').join('.');
        }, true);
        if (location.hash || document.referrer.indexOf(location.origin + '/') === 0 || (n && n.activation && n.activation.from)) start(true);
        else requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(start, 0); }); });
      })();
    </script>`;
        return html.replace(preload, '').replace(sheet, '').replace(entry, () => start);
      },
    },
  };
}

// Static pages (multi-page build), so every /work/<project>/ page deep-links on any static
// host without rewrite rules, and in-page #anchors keep working.
export default defineConfig({
  plugins: [react(), absoluteSeo(), entryAndFonts()],
  build: {
    rollupOptions: {
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        tnd: resolve(import.meta.dirname, 'work/tnd/index.html'),
        datasentry: resolve(import.meta.dirname, 'work/datasentry/index.html'),
        flowcast: resolve(import.meta.dirname, 'work/flowcast/index.html'),
        campussignal: resolve(import.meta.dirname, 'work/campussignal/index.html'),
        scamuraii: resolve(import.meta.dirname, 'work/scamuraii/index.html'),
        resume: resolve(import.meta.dirname, 'resume/index.html'),
        resumeFull: resolve(import.meta.dirname, 'resume/full/index.html'),
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    css: true, // tokens.test.ts reads the stylesheets
    setupFiles: ['src/test-setup.ts'],
  },
});
