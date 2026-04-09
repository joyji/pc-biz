const webpack = require('webpack');
const path = require('path');
var MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
var resolveConfig = require('./inject');
var defaultConfig = require('./default.config');
const {theme} = require('ant-design-vue/lib');
const convertLegacyToken = require('ant-design-vue/lib/theme/convertLegacyToken').default;
const {
	VueLoaderPlugin
} = require('vue-loader/dist/index');
var HtmlWebpackPlugin = require('html-webpack-plugin');
var RofaceInterpolateHtmlPlugin = require('./RofaceInterpolateHtmlPlugin');

const {defaultAlgorithm, defaultSeed} = theme;
const mapToken = defaultAlgorithm(defaultSeed);
const v3Token = convertLegacyToken(mapToken);
// 获取所有注入的配置文件
var config = resolveConfig();
const envMode = process.env.envMode
require('dotenv').config({
	path: `.env.${envMode}`
})
// 正则匹配以 VUE_APP_ 开头的 变量
const prefixRE = /^VUE_APP_/
let env = {}
// 只有 NODE_ENV，BASE_URL 和以 VUE_APP_ 开头的变量将通过 webpack.DefinePlugin 静态地嵌入到客户端侧的代码中
for (const key in process.env) {
	if (key === 'NODE_ENV' || key === 'BASE_URL' || prefixRE.test(key)) {
		env[key] = JSON.stringify(process.env[key])
	}
}
module.exports = {
	entry: {
		app: [
			require.resolve('core-js/stable'),
			require.resolve('regenerator-runtime/runtime'),
			path.resolve(__dirname, '../../src/main'),
			path.resolve(__dirname, '../../profile')
		]
	},
	resolve: {
		alias: {
			'@': path.resolve(__dirname, '../../src'),
			'httpapi': path.resolve(__dirname, '../../src/apis/index'),
		},
		fallback: {
			buffer: require.resolve('buffer'),
			crypto: require.resolve('crypto-browserify'),
			stream: require.resolve('stream-browserify'),
		},
		extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue'],
	},
	externals:{
		'jquery':'jQuery'
	},
	plugins: [
		// new RofaceInterpolateHtmlPlugin(HtmlWebpackPlugin, {
		//   baseUrl: config.path
		// }),
		new CopyWebpackPlugin({
			patterns: [{
				from: path.resolve(__dirname, '../../public'),
				to: path.resolve(__dirname, '../../dist'),
				filter: (resourcePath) => {
					return !(resourcePath.includes('index.html') || resourcePath.includes('asset/index.js'))
				},
			}],
		}),
		new webpack.ProvidePlugin({
			Buffer: ["buffer", "Buffer"]
		}),
		new webpack.DefinePlugin({
			'process.env.INJECT': JSON.stringify(config),
			'process.env': {
				...env
			},
			'__VUE_OPTIONS_API__': true,
			'__VUE_PROD_DEVTOOLS__': false
		}),
		new VueLoaderPlugin(), //new一个实例
		require('unplugin-auto-import/webpack')({
			include: [/\.vue$/],
			imports: ['vue', 'vue-router']
		})
	],
	module: {
		rules: [{
			test: require.resolve('../../src/lib/config'),
			use: [{
				loader: "imports-loader",
				options: {
					additionalCode: "var baseUrl='" + config.path +
						"'" + ",staticUrl='" + config.staticUrl + "',customPage='" + config.customPage + "'"
				}
			}]

		}, {
			test: /\.bpmn$/,
			type: 'asset/source'
		}, {
			test: /\.(js|tsx|jsx)$/,
			exclude: [/node_modules/, /g6.js/],
			use: [
				{
					loader: 'thread-loader',
					options: {
						workers: 2,
						workerParallelJobs: 50,
						workerNodeArgs: ['--max-old-space-size=1024']
					}
				},
				{
					loader: 'babel-loader',
					options: {
						presets: [
							["@babel/env", {"targets": "> 0.25%, not dead"}],
							"@vue/cli-plugin-babel/preset",
							["@babel/preset-react", {
								"runtime": "automatic",
								"throwIfNamespace": false
							}]
						],
						plugins: [
							["@vue/babel-plugin-jsx", {"throwIfNamespace": false}],
							"@babel/plugin-syntax-jsx"
						],
					},
					/*options: {
						// 开启babel缓存
						//第二次构建时，会读取之前的缓存
						cacheDirectory: true
					}*/
				}
			]
		},
			{ //css和less加载器分开配置，否则antd.variable.min.css文件引入会报错
				test: /\.css$/, //正则表达式
				use: [{
					loader: MiniCssExtractPlugin.loader
				},
					"css-loader", //简写
					"postcss-loader"
				]
			},
			{
				test: /\.less$/i, //i忽略大小写
				use: [{
					loader: MiniCssExtractPlugin.loader
				},
					"css-loader",
					"postcss-loader",
					{
						loader: 'less-loader',
						options: {
							lessOptions: {
								javascriptEnabled: true,
								modifyVars: {
									...v3Token,
									'@icon-url': "'" + defaultConfig.icon + "'",
									'@font-size-base': config.fontSize,
									'@tableCellPadding': config.tableCellPadding,
									'@tableHeadFontSize': config.tableHeadFontSize,
									'@font-size-text': config.cusFontSizeText,
									'@input-height-base': config.inputHeightBase,
									'@padding-md': config.btnPadding,
									'@btn-height-base': config.btnHeight,
									'@menuHeight': config.menuHeight,
									'@formItemBottom': config.formItemBottom,
									'@inputHeightBase': config.inputHeightBase,
									'@legendBottom': config.legendBottom,
									'@font-family': config.fontFamily,
									'@primary-color': config.primaryColor,
								}
							}
						}
					}
				]
			},
			{
				test: /\.(ttf|eot|woff|woff2|pdf)$/,
				loader: 'url-loader'
			}, {
				test: /\.(mp4|webm|ogg|mp3|wav|flac|aac)(\?.*)?$/,
				loader: 'url-loader',
				options: {
					query: {
						limit: 10000,
						name: 'video/[name].[ext]'
					}
				}
			}, {
				test: /\.(png|jpg|svg|gif|webp)$/,
				type: 'asset',
				parser: {
					dataUrlCondition: {
						maxSize: 8192
					}
				}
			}, {
				test: /\.vue$/,
				use: [
					{
						loader: 'thread-loader',
						options: {
							workers: 2,
							workerParallelJobs: 50,
							workerNodeArgs: ['--max-old-space-size=1024']
						}
					},
					{
						loader: 'vue-loader'
					}
				]
			}
		]
	},
	/*cache: {
		// 将缓存类型设置为文件系统,默认是memory
		type: 'filesystem',
		buildDependencies: {
			// 更改配置文件时，重新缓存
			config: [__filename]
		}
	},
	optimization: {
		// 值为"single"会创建一个在所有生成chunk之间共享的运行时文件
		runtimeChunk: 'single',
		moduleIds: 'deterministic',
	}*/
}
