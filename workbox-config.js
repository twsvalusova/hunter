module.exports = {
  globDirectory: 'dist',
  globPatterns: [
    '**/*.{html,json,png,ico,js,jpg}'
  ],
  swDest: 'dist/service-worker.js',
  ignoreURLParametersMatching: [
    /^utm_/,
    /^fbclid$/
  ]
};
