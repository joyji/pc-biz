/*
 * @Author: swei1 swei1@amarsoft.com
 * @Date: 2023-11-27 18:38:51
 * @LastEditors: swei1 swei1@amarsoft.com
 * @LastEditTime: 2023-12-07 15:45:08
 * @FilePath: /roface_vue/config/webpack.improve.config.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

var {
	merge
} = require('webpack-merge');
var path = require('path');
var HtmlWebpackPlugin = require('html-webpack-plugin');
var MiniCssExtractPlugin = require('mini-css-extract-plugin');
const common = require('./webpack.common.js');
const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;

module.exports = merge(common, {
	mode: 'development',
	devtool: 'eval-source-map',
	optimization: {
		splitChunks: {
			cacheGroups: {
				common: {
					name: "common",
					chunks: "initial",
					minSize: 1,
					priority: 0
				},
				vendor: {
					name: "vendor",
					test: /[\\/]node_modules[\\/]/,
					chunks: "initial",
					priority: 10
				}
			}
		}
	},
	output: {
		path: path.resolve(__dirname, '../../improve'),
		filename: "[name].[chunkhash:8].js",
		chunkFilename: "js/[name].[chunkhash:8].async.js",
		//publicPath: "http://localhost:3004/"
	},
	resolve: {
		fallback: {
			assert: require.resolve('assert'),
			buffer: require.resolve('buffer'),
			console: require.resolve('console-browserify'),
			constants: require.resolve('constants-browserify'),
			crypto: require.resolve('crypto-browserify'),
			domain: require.resolve('domain-browser'),
			events: require.resolve('events'),
			http: require.resolve('stream-http'),
			https: require.resolve('https-browserify'),
			os: require.resolve('os-browserify/browser'),
			path: require.resolve('path-browserify'),
			punycode: require.resolve('punycode'),
			process: require.resolve('process/browser'),
			querystring: require.resolve('querystring-es3'),
			stream: require.resolve('stream-browserify'),
			string_decoder: require.resolve('string_decoder'),
			sys: require.resolve('util'),
			timers: require.resolve('timers-browserify'),
			tty: require.resolve('tty-browserify'),
			url: require.resolve('url'),
			util: require.resolve('util'),
			vm: require.resolve('vm-browserify'),
			zlib: require.resolve('browserify-zlib')
		}
	},
	plugins: [
		new HtmlWebpackPlugin({
			hash: true,
			inject: true,
			template: path.resolve(__dirname, '../../public/index.html'),
			filename: 'index.html',
			scriptLoading: 'defer',
			chunks: ['vendor', 'common', 'app']
		}),
		new MiniCssExtractPlugin({
			filename: '[name].style.[hash].css',
			chunkFilename: "css/[name].async.[chunkhash].css",
			ignoreOrder: true,
		}),
		// new BundleAnalyzerPlugin({
		//   analyzerMode: 'server',       // 默认值：server，共有server，static，json，disabled四种模式
		//   analyzerHost: '127.0.0.1',    // 默认值：127.0.0.1，在server模式下使用的主机启动HTTP服务器。
		//   analyzerPort: 8888,           // 默认值：8888，在server模式下使用的端口号
		//   reportFilename:"report.html", // 默认值：report.html，在static模式下生成的捆绑报告文件的路径名
		//   openAnalyzer:true,            // 默认值：true，是否在默认浏览器中自动打开报告
		// })
	],
})
