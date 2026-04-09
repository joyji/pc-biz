/*
 * @Author: swei1 swei1@amarsoft.com
 * @Date: 2020-07-23 00:05:34
 * @LastEditors: swei1 swei1@amarsoft.com
 * @LastEditTime: 2024-02-07 11:19:17
 * @FilePath: /create-react-component-song-master/extension.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
'use strict';
const vscode = require('vscode');
const utils = require('./utils');
const createAmixModule = require('./create/createAmixModule')
const createAmixPage = require('./create/createAmixPage')
const createAmixCode = require('./create/createAmixCode')
const {
  logger,
  generators
} = utils;

function activate(context) {
  // 注册命令
  const componentsList = [{
      type: 'initAmixModule',
      commandID: 'extension.initAmixModule'
    },
    {
      type: 'initAmixPage',
      commandID: 'extension.initAmixPage'
    },
    {
      type: 'addButton',
      commandID: 'extension.addButton'
    },
    {
      type: 'openModal',
      commandID: 'extension.openModal'
    },
    {
      type: 'rest',
      commandID: 'extension.rest'
    }
  ];
  componentsList.forEach(comp => {
    let type = comp.type;
    let disposable = vscode.commands.registerCommand(comp.commandID, uri => {
      if (type === 'initAmixModule') {
        // 创建模块
        createAmixModule(uri, type);
      } else if (type === 'initAmixPage') {
        createAmixPage(uri, type);
      } else {
        createAmixCode(uri, type);
      }
    });
    context.subscriptions.push(disposable);
  });
}

/**
 * 插件被激活时触发，所有代码总入口
 * @param {*} context 插件上下文
 */
module.exports = {
  activate
};