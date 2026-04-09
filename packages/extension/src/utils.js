/*
 * @Author: swei1 swei1@amarsoft.com
 * @Date: 2024-02-01 11:17:42
 * @LastEditors: swei1 swei1@amarsoft.com
 * @LastEditTime: 2024-02-07 09:16:20
 * @FilePath: /extension/utils.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
'use strict';
const vscode = require('vscode');
const fse = require('fs-extra');
const fs = require('fs');
const path = require('path');
const pascalCase = require('change-case').pascalCase;
const camelCase = require('change-case').camelCase;

function logger(type, msg = '') {
  switch (type) {
    case 'success':
      return vscode.window.setStatusBarMessage(`Success: ${msg}`, 5000);
    case 'warning':
      return vscode.window.showWarningMessage(`Warning: ${msg}`);
    case 'error':
      return vscode.window.showErrorMessage(`Failed: ${msg}`);
  }
}

module.exports = {
  logger,
  generators: {
    templatesDir: path.join(__dirname, '/templates'),

    createFile: (file, data) =>
      new Promise(resolve => {
        let output = fse.outputFile(file, data);
        resolve(output);
      }),

    resolveWorkspaceRoot: path =>
      path.replace('${workspaceFolder}', vscode.workspace.rootPath),
    // 返回需要返回的路径
    createComponentDir: function (uri, componentName, isInit) {
      let contextMenuSourcePath;

      if (uri && fs.lstatSync(uri.fsPath).isDirectory()) {
        contextMenuSourcePath = uri.fsPath;
      } else if (uri) {
        contextMenuSourcePath = path.dirname(uri.fsPath);
      } else {
        contextMenuSourcePath = vscode.workspace.rootPath;
      }
      // if 是初始化页面写入的路径 else 初始化页面整体模板
      let componentDir = isInit ? `${contextMenuSourcePath}/${pascalCase(
        componentName
      )}` : `${contextMenuSourcePath}`;
      fse.mkdirsSync(componentDir);

      return componentDir;
    },
    // 创建列表文件
    createList: function (componentDir, componentName, type = '') {
      let templateFileName = `${this.templatesDir}/list.template`;

      componentName = componentName.replace('.vue', '')

      let content = fs
        .readFileSync(templateFileName)
        .toString()
        .replace(/{componentName}/g, componentName);

      let filename = type === 'initAmixModule' ? `${componentDir}/index.vue` :
        `${componentDir}/${componentName}.vue`;

      return this.createFile(filename, content);
    },
    // 创建单列表文件
    createDataTable: function (componentDir, componentName, type = '') {
      let templateFileName = `${this.templatesDir}/datatable.template`;

      componentName = componentName.replace('.vue', '')

      let content = fs
        .readFileSync(templateFileName)
        .toString()
        .replace(/{componentName}/g, componentName);

      let filename = type === 'initAmixModule' ? `${componentDir}/index.vue` :
        `${componentDir}/${componentName}.vue`;

      return this.createFile(filename, content);
    },
    // 创建多Tab列表文件
    createTabList: function (componentDir, componentName, type = '') {
      let templateFileName = `${this.templatesDir}/tabList.template`;

      componentName = componentName.replace('.vue', '')

      let content = fs
        .readFileSync(templateFileName)
        .toString()
        .replace(/{componentName}/g, componentName);

      let filename = type === 'initAmixModule' ? `${componentDir}/index.vue` :
        `${componentDir}/${componentName}.vue`;

      return this.createFile(filename, content);
    },
    // 创建左右结构列表文件
    createHorizontalLists: function (componentDir, componentName, type = '') {
      let templateFileName = `${this.templatesDir}/horizontalList.template`;

      componentName = componentName.replace('.vue', '')

      let content = fs
        .readFileSync(templateFileName)
        .toString()
        .replace(/{componentName}/g, componentName);

      let filename = type === 'initAmixModule' ? `${componentDir}/index.vue` :
        `${componentDir}/${componentName}.vue`;

      return this.createFile(filename, content);
    },
    // 创建上下结构列表文件
    createVerticalLists: function (componentDir, componentName, type = '') {
      let templateFileName = `${this.templatesDir}/verticalList.template`;

      componentName = componentName.replace('.vue', '')

      let content = fs
        .readFileSync(templateFileName)
        .toString()
        .replace(/{componentName}/g, componentName);

      let filename = type === 'initAmixModule' ? `${componentDir}/index.vue` :
        `${componentDir}/${componentName}.vue`;

      return this.createFile(`${componentDir}/index.vue`, content);
    },
    // 创建新增表单
    createInfo: function (componentDir, componentName, type = '') {
      let templateFileName = `${this.templatesDir}/info.template`;
      componentName = componentName.replace('.vue', '')
      let content = fs
        .readFileSync(templateFileName)
        .toString()
        .replace(/{componentName}/g, componentName);

      let filename = type === 'initAmixModule' ? `${componentDir}/${componentName}Info.vue` :
        `${componentDir}/${componentName}.vue`;

      return this.createFile(filename, content);
    },
    getTemplateContent: function (templateName) {
      let templateFileName = `${this.templatesDir}/${templateName}`;
      let content = fs
        .readFileSync(templateFileName)
        .toString()
      return content;
    },
    createEditTable: function (componentDir, componentName, type = '') {
      let templateFileName = `${this.templatesDir}/editTable.template`;

      componentName = componentName.replace('.vue', '')

      let content = fs
        .readFileSync(templateFileName)
        .toString()
        .replace(/{componentName}/g, componentName);

      let filename = type === 'initAmixModule' ? `${componentDir}/index.vue` :
        `${componentDir}/${componentName}.vue`;

      return this.createFile(filename, content);
    },
    createTreeTable: function (componentDir, componentName, type = '') {
      let templateFileName = `${this.templatesDir}/treeTable.template`;

      componentName = componentName.replace('.vue', '')

      let content = fs
        .readFileSync(templateFileName)
        .toString()
        .replace(/{componentName}/g, componentName);

      let filename = type === 'initAmixModule' ? `${componentDir}/index.vue` :
        `${componentDir}/${componentName}.vue`;

      return this.createFile(filename, content);
    },
    createDetailInfoGroup: function (componentDir, componentName, type = '') {
      let templateFileName = `${this.templatesDir}/detailInfoGroup.template`;

      componentName = componentName.replace('.vue', '')

      let content = fs
        .readFileSync(templateFileName)
        .toString()
        .replace(/{componentName}/g, componentName);

      let filename = type === 'initAmixModule' ? `${componentDir}/index.vue` :
        `${componentDir}/${componentName}.vue`;

      return this.createFile(filename, content);
    }
  }
};