import path from 'path';
import vue from '@vitejs/plugin-vue';
import md from './plugin/md';
import docs from './plugin/docs';
import vueJsx from '@vitejs/plugin-vue-jsx';
import AutoImport from 'unplugin-auto-import/vite';
import rollupNodePolyFill from 'rollup-plugin-node-polyfills'
import {
  NodeGlobalsPolyfillPlugin
} from '@esbuild-plugins/node-globals-polyfill'
import {
  NodeModulesPolyfillPlugin
} from '@esbuild-plugins/node-modules-polyfill'
/**
 * @type {import('vite').UserConfig}
 */
export default {
  resolve: {
    alias: {
      vue: 'vue/dist/vue.esm-bundler.js',
      'ant-design-vue/es': path.resolve(__dirname, './innerComponents'),
      '@': path.resolve(__dirname, './src'),
      util: 'rollup-plugin-node-polyfills/polyfills/util',
      sys: 'util',
      events: 'rollup-plugin-node-polyfills/polyfills/events',
      stream: 'rollup-plugin-node-polyfills/polyfills/stream',
      path: 'rollup-plugin-node-polyfills/polyfills/path',
      querystring: 'rollup-plugin-node-polyfills/polyfills/qs',
      punycode: 'rollup-plugin-node-polyfills/polyfills/punycode',
      url: 'rollup-plugin-node-polyfills/polyfills/url',
      http: 'rollup-plugin-node-polyfills/polyfills/http',
      https: 'rollup-plugin-node-polyfills/polyfills/http',
      os: 'rollup-plugin-node-polyfills/polyfills/os',
      assert: 'rollup-plugin-node-polyfills/polyfills/assert',
      constants: 'rollup-plugin-node-polyfills/polyfills/constants',
      timers: 'rollup-plugin-node-polyfills/polyfills/timers',
      console: 'rollup-plugin-node-polyfills/polyfills/console',
      vm: 'rollup-plugin-node-polyfills/polyfills/vm',
      zlib: 'rollup-plugin-node-polyfills/polyfills/zlib',
      tty: 'rollup-plugin-node-polyfills/polyfills/tty',
      domain: 'rollup-plugin-node-polyfills/polyfills/domain',
      buffer: 'rollup-plugin-node-polyfills/polyfills/buffer-es6', // add buffer
      process: 'rollup-plugin-node-polyfills/polyfills/process-es6', // add process
    },
    extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue','.md']
  },
  build: {
    rollupOptions: {
      entry: {
        app: [
          require.resolve('core-js/stable'),
          require.resolve('regenerator-runtime/runtime'),
          path.resolve(__dirname, './src/main')
        ]
      },
      plugins: [
        // Enable rollup polyfills plugin used during production bundling
        rollupNodePolyFill()
      ],
      output: {
        // 禁用浏览器缓存，确保每次都获取最新的代码
        manualChunks: () => 'everything.js',
      },
    }
  },
  server: {
    host: '127.0.0.1',
  },
  plugins: [
    vueJsx({
      // options are passed on to @vue/babel-plugin-jsx
      mergeProps: false,
      enableObjectSlots: false,
    }),
    docs(),
    md(),
    vue({
      include: [/\.vue$/, /\.md$/],
    }),
    AutoImport({
      include: [
          /\.vue$/,
          /\.vue\?vue/, // .vue
          /\.md$/, // .md
          /\.js$/,
          /\.ts$/,
      ],
      dts: path.resolve(__dirname, './auto-imports.d.ts'),
      imports: ['vue', 'vue-router'],
    }),
  ],
  optimizeDeps: {
    include: [
      'fetch-jsonp',
      '@ant-design/icons-vue',
      'lodash-es',
      'dayjs',
      'vue',
      'vue-router',
      'vue-i18n',
      'async-validator',
    ],
    esbuildOptions: {
      // Node.js global to browser globalThis
      define: {
        global: 'globalThis'
      },
      // Enable esbuild polyfill plugins
      plugins: [
        NodeGlobalsPolyfillPlugin({
          process: true,
          buffer: true
        }),
        NodeModulesPolyfillPlugin()
      ]
    }
  },
  css: {
    preprocessorOptions: {
      less: {
        javascriptEnabled: true,
        // includePaths: ["node_modules/"],
      },
    },
  },
};
