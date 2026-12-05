module.exports = {
  globDirectory: 'dist',
  globPatterns: [
  '**/*.{html,json,png,ico,js,jpg,ttf,woff,woff2}'
],
  swDest: 'dist/service-worker.js',
  ignoreURLParametersMatching: [
    /^utm_/,
    /^fbclid$/
  ]
};
