/*
process.env.NODE_ENV = 'production';
var webpack = require('webpack');
var config = require('../config/webpack.roface.config.js');

webpack(config).run((err, stats) => {
  if (err) {
    console.log('Failed to compile.', [err]);
    process.exit(1);
  }

  if (stats.compilation.errors.length) {
    console.log('Failed to compile.', stats.compilation.errors);
    process.exit(1);
  }

  console.log('build success');
});*/

var path = require('path');
var fs = require('fs');
// 1.先拷贝后编译 保留less文件 为后续项目的自定义样式提供支持
// 不使用webpack打包
function copyFolder(from, to) {
	let files = [];
	if (fs.existsSync(to)) {
		files = fs.readdirSync(from);
		files.forEach(function (file, index) {
			var targetPath = from + "/" + file;
			var toPath = to + '/' + file;
			if (fs.statSync(targetPath).isDirectory()) {
				copyFolder(targetPath, toPath);
			} else {
				fs.copyFileSync(targetPath, toPath);
			}
		});
	} else {
		fs.mkdirSync(to);
		copyFolder(from, to);
	}
}

// 删除目录
function deleteFolder(path) {
	let files = [];
	if (fs.existsSync(path)) {
		files = fs.readdirSync(path);
		files.forEach(function (file, index) {
			let curPath = path + "/" + file;
			if (fs.statSync(curPath).isDirectory()) {
				deleteFolder(curPath);
			} else {
				fs.unlinkSync(curPath);
			}
		});
		fs.rmdirSync(path);
	}
}

// 获取所有的js文件
function getAllJsFile(compilePath) {
	let jsFiles = [];
	if (fs.existsSync(compilePath)) {
		fs.readdirSync(compilePath).forEach(function (file) {
			let curPath = compilePath + '/' + file;
			if (fs.statSync(curPath).isDirectory()) {
				jsFiles = jsFiles.concat(getAllJsFile(curPath));
			} else if (file.endsWith('.js')) {
				jsFiles.push(curPath);
			}
		});
	}
	return jsFiles;
}

function transformFile(compilePath) {
	var allFiles = getAllJsFile(compilePath);
	console.log(`开始编译代码共${allFiles.length}个文件`);
	allFiles.forEach((file) => {
		require("@babel/core").transformFile(file, {
			sourceMaps: true,
			presets: [["@babel/env", {"targets": "> 0.25%, not dead"}], "@babel/preset-react"],
			plugins: [
				["@babel/plugin-proposal-decorators", {"legacy": true}],
				["@babel/plugin-proposal-class-properties"],
				["@babel/plugin-proposal-export-namespace-from"],
				["@babel/plugin-proposal-export-default-from"],
				["@babel/plugin-proposal-optional-chaining"],
			]
		}, function (err, result) {
			if (!err) {
				fs.writeFile(file, result.code, function (err) {
					if (!err) {
						console.log(`${file}=>编译成功`);
					}
				});
			} else {
				console.log("操作失败", err);
			}
		});
	});
}

// 先将组件库拷贝至roface目录下
var componentsPath = path.resolve(__dirname, '../../src/components');
var compilePath = path.resolve(__dirname, '../../roface/lib');

// 删除编译目录下的lib目录
console.log('开始移除lib目录');
//deleteFolder(compilePath);
console.log('开始拷贝lib目录');
//copyFolder(componentsPath, compilePath);
// 执行编译操作
transformFile(compilePath);

