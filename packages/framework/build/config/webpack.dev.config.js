/*
 * @Author: rhuang
 * @Date: 2022-02-08 15:52:51
 * @LastEditTime: 2023-12-08 22:34:25
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
 */
const {merge} = require('webpack-merge');
var path = require('path');
var fs = require('fs');
var RofaceInterpolateHtmlPlugin = require('./RofaceInterpolateHtmlPlugin');
var HtmlWebpackPlugin = require('html-webpack-plugin');
const {CleanWebpackPlugin} = require('clean-webpack-plugin')
var MiniCssExtractPlugin = require('mini-css-extract-plugin');
const ESLintPlugin = require('eslint-webpack-plugin');
const common = require('./webpack.common.js');
var resolveConfig = require('./inject');

// 获取所有注入的配置文件
var config = resolveConfig();

// 给index.js文件注入参数
var data = fs.readFileSync(path.resolve(__dirname, '../../public/asset/index.js'));
var tempData = 'var fileSize=' + config.fileSize + ';\n' + data.toString();
fs.writeFileSync(path.resolve(__dirname, '../../public/loadIndex.js'), tempData);

const getBaseUrl = () => {
	return eval(fs.readFileSync(path.resolve(__dirname, '../../profile.js')).toString()).baseUrl;
};

module.exports = merge(common, {
	mode: 'development',
	devtool: 'eval-cheap-module-source-map',
	optimization: {
		splitChunks: {
			cacheGroups: {
				common: {
					name: "common",
					chunks: "all",
					minSize: 1,
					priority: 0
				},
				vendor: {
					name: "vendor",
					test: /[\\/]node_modules[\\/]/,
					chunks: "all",
					priority: 10
				}
			}
		}
	},
	output: {
		path: path.resolve(__dirname, '../../static'),
		filename: "[name].js",
		devtoolModuleFilenameTemplate: (info) => {
			const resPath = info.resourcePath;
			if ((/\.vue$/.test(resPath) && info.allLoaders !== '') || /node_modules/.test(resPath)) {
				return `webpack:///${resPath}?${info.hash}`;
			}
			return `webpack:///${resPath.replace('./src', 'SouceCode')}`;
		}
		// publicPath: "http://localhost:3004/"
	},
	plugins: [
		new RofaceInterpolateHtmlPlugin(HtmlWebpackPlugin, {
			baseUrl: getBaseUrl
		}),

		new HtmlWebpackPlugin({
			hash: true,
			inject: 'body',
			template: path.resolve(__dirname, '../../public/index.html'),
			filename: 'index.html',
			scriptLoading: 'defer',
			chunks: ['vendor', 'common', 'app']
		}),
		new MiniCssExtractPlugin({
			filename: '[name].style.css',
			ignoreOrder: true
		}),
		new CleanWebpackPlugin(),
		// new ESLintPlugin({
		//   context:path.resolve(__dirname, '../src'),
		//   fix: true,
		//   extensions: ['js', 'jsx', 'tsx'],
		//   exclude: '/node_modules/'
		// })
	]

})
