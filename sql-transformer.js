const path = require('path');

function loadDefaultTransformer() {
  const candidates = [
    path.join(
      __dirname,
      'node_modules',
      'expo',
      'node_modules',
      '@expo',
      'metro-config',
      'build',
      'babel-transformer.js'
    ),
    path.join(
      __dirname,
      'node_modules',
      '@expo',
      'metro-config',
      'build',
      'babel-transformer.js'
    ),
  ];
  for (const p of candidates) {
    try {
      return require(p);
    } catch (e) {
      // try next candidate
    }
  }
  throw new Error(
    '[sql-transformer] Unable to resolve the default Expo babel transformer. Tried: ' +
      candidates.join(', ')
  );
}

const defaultTransformer = loadDefaultTransformer();

module.exports.transform = function (props) {
  if (props.filename && props.filename.endsWith('.sql')) {
    return {
      ast: null,
      code: `module.exports = ${JSON.stringify(props.src)};`,
    };
  }
  return defaultTransformer.transform(props);
};
