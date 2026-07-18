const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
config.resolver.sourceExts.push('sql', 'mjs');
config.resolver.assetExts.push('wasm');
config.transformer = {
  ...config.transformer,
  babelTransformerPath: require.resolve('./sql-transformer.js'),
};

// Add required headers for wa-sqlite/OPFS on web
config.server = {
  ...config.server,
  enhanceMiddleware: (middleware) => {
    return (req, res, next) => {
      res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
      res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
      return middleware(req, res, next);
    };
  },
};

module.exports = config;
