/*
 * @Author: rhuang
 * @Date: 2022-02-14 15:30:01
 * @LastEditTime: 2023-12-08 22:14:50
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
 */
const {
	merge
} = require('webpack-merge');
const path = require('path');
const fs = require('fs');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const TerserPlugin = require("terser-webpack-plugin");
const {
	WebpackManifestPlugin
} = require('webpack-manifest-plugin');
const WebpackObfuscator = require('webpack-obfuscator');
const ProgressBarPlugin = require('progress-bar-webpack-plugin');
const SpeedMeasurePlugin = require("speed-measure-webpack-plugin");
const smp = new SpeedMeasurePlugin();
const common = require('./webpack.common.js');
const resolveConfig = require('./inject');
const {BundleAnalyzerPlugin} = require('webpack-bundle-analyzer');
const IgnoreFolderPlugin = require('./IgnoreFolderPlugin.js');

// 获取所有注入的配置文件
var config = resolveConfig();

// 给index.js文件注入参数
// var data = fs.readFileSync(path.resolve(__dirname, '../public/asset/index.js'));
// var tempData = 'var fileSize=' + config.fileSize + ';\n' + data.toString();
// fs.writeFileSync(path.resolve(__dirname, '../public/loadIndex.js'), tempData);

const isBuildReport = process.env.npm_lifecycle_event === 'build:report';

let proConfig = merge(common, {
	mode: "production",
	// 生产环境关闭source-map
	devtool: "source-map",
	optimization: {
		minimize: true,
		minimizer: [
			new TerserPlugin({
				parallel: true,
				terserOptions: {
					output:{
						comments:false,
						beautify:false,
						semicolons:true
					},
					compress: {
						drop_console: true,
						drop_debugger:true,
						collapse_vars:true,
						reduce_vars:true,
						reduce_funcs:true
					}
				},
				extractComments:false
			}),
			new CssMinimizerPlugin({
				exclude: [/\/node_modules/, path.resolve(__dirname, '../../public')],
				minimizerOptions: {
					preset: [
						'default',
						{
							discardComments: {
								removeAll: true
							}
						}
					]
				}
			}),
			// new WebpackObfuscator({
			// 	renameGlobals:true,
			// 	rotateStringArray:true,
			// 	compact:true,
			// 	selfDefending:true,
			// 	stringArray:true,
			// })
		],
		splitChunks: {
			minSize: 20000,
			maxSize: 300000,
			cacheGroups: {
				common: {
						name: "common",
						chunks: "initial",
						minSize: 1,
						priority: 0
				},
				vendor: {  
						test: /[\\/]node_modules[\\/]/, // 匹配所有node_modules  
						priority: 10,  
						name: 'vendors', // 打包后的文件名  
				},  
				vendor4: {
						chunks: 'initial',
						test: /[\\/]components[\\/]+/,
						name: 'vendor4',
						priority: 1
				}
			}
		}
	},
	output: {
		path: path.resolve(__dirname, '../../dist'),
		filename: "js/[name].[chunkhash:8].min.js"
	},
	externals: {
		vue: 'Vue',
		'ant-design-vue': 'antd',
		echarts: 'echarts',
		'@antv/g6': 'G6',
		dayjs: 'dayjs',
		'@vueup/vue-quill': 'VueQuill',
		'jspdf': 'jspdf',
		html2canvas: "html2canvas"
	},
	plugins: [
		new HtmlWebpackPlugin({
			inject: 'body',
			template: path.resolve(__dirname, '../../public/index.html'),
			filename: 'index.html',
			scriptLoading: 'defer',
			minify: {
				// 压缩html
				removeComments: true,
				collapseWhitespace: true,
				removeRedundantAttributes: true,
				useShortDoctype: true,
				removeEmptyAttributes: true,
				removeStyleLinkTypeAttributes: true,
				keepClosingSlash: true,
				minifyJS: true,
				minifyCSS: true,
				minifyURLs: true
			}
		}),
		new MiniCssExtractPlugin({
			filename: 'css/[name].style.[chunkhash].css',
		}),
		new ProgressBarPlugin(),
		new IgnoreFolderPlugin(config.buildIgnore)
	],
	// 配置输出信息
	stats: {
		assets: true,
		modules: true,
		entrypoints: true, // 不显示入口点信息
		builtAt: true, // 显示构建时间信息
		colors: true, // 使用彩色输出
		performance: true, // 显示性能提示信息
	}
})

if (isBuildReport) {
	proConfig.plugins.push(new BundleAnalyzerPlugin())
	// proConfig = smp.wrap(proConfig)
}

module.exports = proConfig
