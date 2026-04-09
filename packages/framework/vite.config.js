/*
 * @Author: rhuang
 * @Date: 2022-08-29 14:23:42
 * @LastEditTime: 2023-12-08 21:53:31
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
 */
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import legacy from '@vitejs/plugin-legacy';
import mkcert from 'vite-plugin-mkcert';
import htmlTemplate from 'vite-plugin-html-template';
import AutoImport from 'unplugin-auto-import/vite';
import { NodeGlobalsPolyfillPlugin } from '@esbuild-plugins/node-globals-polyfill'
import { NodeModulesPolyfillPlugin } from '@esbuild-plugins/node-modules-polyfill'
import { generateModifyVars } from './build/generate/generateModifyVars';
import rollupNodePolyFill from 'rollup-plugin-node-polyfills'
import requireTransform from 'vite-plugin-require-transform';
import path from 'path';
import proxy from './proxy'
import { fileURLToPath, URL } from "node:url";

const CWD = process.cwd();

let env = {}
const prefixRE = /^VUE_APP_/

// 只有 NODE_ENV，BASE_URL 和以 VUE_APP_ 开头的变量将通过 webpack.DefinePlugin 静态地嵌入到客户端侧的代码中
for (const key in process.env) {
	if (key === 'NODE_ENV' || key === 'BASE_URL' || prefixRE.test(key)) {
		env[key] = JSON.stringify(process.env[key])
	}
}
// https://vitejs.dev/config/
export default defineConfig(({
	command,
	mode,
	ssrBuild
}) => {
	const {
		VITE_BASE_URL
	} = loadEnv(mode, CWD);

	if (command === 'serve') {
		//dev
	} else {
		//build
	}
	return {
		define: {
			'process.env': {
				...env
			}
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
		base: VITE_BASE_URL, // 设置打包路径
		// root:path.resolve(__dirname,'./public'),
		resolve: {
			alias: {
				'vue$': path.resolve(__dirname, 'node_modules/vue/dist/vue.esm-bundler.js'),
				'@': fileURLToPath(new URL('./src', import.meta.url)),
				'httpapi': path.resolve(__dirname, './src/apis/index'),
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
			extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue', '.md']
		},
		assetsInclude: ['**/*.bpmn'],
		
		server: {
			https: false,
			host: '127.0.0.1',
			port: 3005, // 设置服务启动端口号
			open: true, // 设置服务启动时是否自动打开浏览器
			cors: true, // 允许跨域
			hmr: {
				overlay: true,
				// 解决热更新不同步的问题
				port: 443,
			},
			// 设置代理，根据项目实际情况配置
			proxy:proxy,
		},
		css: {
			preprocessorOptions: {
				less: {
					modifyVars: generateModifyVars(),
					javascriptEnabled: true,
				},
			},
		},
		optimizeDeps: {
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
		plugins: [

			//提供Vue3 sfc支持
			vue(),
			//提供Vue3 jsx支持
			vueJsx(),
			//提供浏览器兼容性支持
			legacy({
				targets: ['defaults', 'not IE 11'],
			}),
			htmlTemplate({
				hash: true,
				inject: 'body',
				template: path.resolve(__dirname, '../public/index.html'),
				filename: 'index.html',
				scriptLoading: 'defer',
				chunks: ['vendor', 'common', 'app']
			}),
			//
			// usePluginImport({
			//     libraryName: "ant-design-vue",
			//     libraryDirectory: "es",
			//     style: true,
			// }),
			mkcert({
				targets:[{
					src: path.resolve(__dirname, './public'),
					dest: path.resolve(__dirname, '../static'),
				}]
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
			requireTransform({
				fileRegex: /.js$|.jsx|.vue$/
			}),
			// NodeGlobalsPolyfillPlugin({
			//     process: true,
			//     buffer: true
			// }),
			// NodeModulesPolyfillPlugin(),
		],

	}


})
