// Generates dist/service-worker.js after `expo export -p web`.
// Everything the app needs (HTML for every route, JS bundles, fonts, question
// images, icons, manifest) is precached so the quiz works fully offline.
module.exports = {
  globDirectory: 'dist',
  globPatterns: [
    '**/*.{html,json,js,css,png,jpg,jpeg,gif,webp,svg,ico,ttf,otf,woff,woff2}',
  ],
  globIgnores: [
    // The app only uses the Feather icon set; skip the other ~4 MB of icon
    // fonts that @expo/vector-icons emits so the offline download stays small.
    '**/@expo/vector-icons/**/Fonts/!(Feather).*.ttf',
  ],
  swDest: 'dist/service-worker.js',
  // The shared JS bundle is close to Workbox's 2 MB default; files above the
  // limit are silently skipped, which would break offline startup.
  maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
  ignoreURLParametersMatching: [/^utm_/, /^fbclid$/],
  // Take control of the page on the first visit so it is offline-ready
  // immediately. New versions activate once every open tab of the app has
  // been closed (no skipWaiting), so a running session never loses the
  // lazily-loaded route chunks it still depends on.
  clientsClaim: true,
  cleanupOutdatedCaches: true,
  runtimeCaching: [
    {
      // Page navigations that aren't precached directly, e.g. /test/abc123.
      // Static export produces one HTML template per dynamic route, so serve
      // that template from the precache; it hydrates to the right screen.
      urlPattern: ({ request }) => request.mode === 'navigate',
      handler: async ({ request, url }) => {
        const templates = {
          test: '/test/[id].html',
          results: '/results/[id].html',
          category: '/category/[slug].html',
        };
        const fromCache = (path) =>
          caches.match(path, { ignoreSearch: true });

        const segments = url.pathname.split('/').filter(Boolean);
        const template = segments.length === 2 && templates[segments[0]];
        if (template) {
          const cached = await fromCache(template);
          if (cached) return cached;
        }

        try {
          return await fetch(request);
        } catch (error) {
          const trimmed = url.pathname.replace(/\/+$/, '');
          return (
            (trimmed && (await fromCache(trimmed + '.html'))) ||
            (await fromCache('/+not-found.html')) ||
            (await fromCache('/index.html')) ||
            Response.error()
          );
        }
      },
    },
  ],
};
