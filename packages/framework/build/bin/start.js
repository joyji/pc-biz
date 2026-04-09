/*
 * @Author: rhuang
 * @Date: 2022-02-08 16:14:31
 * @LastEditTime: 2022-08-24 16:40:34
 * @LastEditors: rhuang
 * @Description:
 */
const webpackDevServer = require('webpack-dev-server');
const webpack = require('webpack');
const path = require('path');
const config = require('../config/webpack.improve.config');
var defaultConfig = require('../config/default.config');

const options = {
	hot: true,
	open: true,
	host: defaultConfig.host,
	port: defaultConfig.port,
	headers: {
		"Access-Control-Allow-Origin": "http://localhost:3004",
		"Access-Control-Allow-Methods": "GET,PUT,POST,DELETE",
		"Access-Control-Allow-Credentials": "true",
		"Access-Control-Allow-Headers": "x-requested-with,content-type"
	}
};

const compiler = webpack(config);
const server = new webpackDevServer(options, compiler);

server.start(defaultConfig.port, defaultConfig.host, () => {
	console.log(`dev server listening on port ${defaultConfig.port}`, compiler.context);
})
