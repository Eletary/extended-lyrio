// vite.config.ts

import pkg from './package.json';

import { defineConfig } from 'vite';
import monkey from 'vite-plugin-monkey';

const endpoint = new URL('/api/random', process.env.CANDYBAR_API_ORIGIN || 'http://127.0.0.1:8787');
if (endpoint.protocol !== 'https:' && !(endpoint.protocol === 'http:' && endpoint.hostname === '127.0.0.1')) {
  throw new Error('CANDYBAR_API_ORIGIN must use HTTPS or local loopback');
}

export default defineConfig({
  define: { CANDYBAR_API_URL: JSON.stringify(endpoint.href) },
  build: {
    minify: "oxc"
  },
  plugins: [
    monkey({
      entry: 'src/main.ts',
      build: {
        metaFileName: true
      },
      userscript: {
        name: 'extended-lyrio',
        namespace: 'https://github.com/Eletary/extended-lyrio',
        version: pkg.version,
        description: 'Modern Lyrio enhancer',
        author: 'ppip',
        match: [
          '*://nflsoi.cc/*',
          '*://www.nflsoi.cc/*'
        ],
        grant: ['GM_setClipboard', 'GM_setValue', 'GM_getValue', 'GM_info', 'GM_xmlhttpRequest'],
        connect: [endpoint.hostname, 'v1.hitokoto.cn'],
        updateURL: 'https://github.com/Eletary/extended-lyrio/releases/latest/download/extended-lyrio.meta.js',
        downloadURL: 'https://github.com/Eletary/extended-lyrio/releases/latest/download/extended-lyrio.user.js',
        require: [
          'https://cdn.jsdelivr.net/npm/marked/marked.min.js'
        ],
      },
    }),
  ],
});
