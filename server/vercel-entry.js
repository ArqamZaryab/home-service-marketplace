'use strict';

// Committed Vercel Services entrypoint delegating to the self-contained esbuild bundle built by npm run vercel-build.
const serverModule = require('./dist/index.js');

module.exports = serverModule.default || serverModule;
