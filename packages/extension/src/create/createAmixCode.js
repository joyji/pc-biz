/*
 * @Author: swei1 swei1@amarsoft.com
 * @Date: 2024-02-05 16:37:58
 * @LastEditors: swei1 swei1@amarsoft.com
 * @LastEditTime: 2024-02-07 09:17:13
 * @FilePath: /extension/createAmixModule.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
'use strict';
const vscode = require('vscode');
const utils = require('../utils');
const {
    logger,
    generators
} = utils;

// 创建模块
async function createAmixCode(uri, type) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showInformationMessage('没有打开的编辑器');
        return;
    }
    const position = editor.selection.active; // 获取当前光标位置

    let templateMap = {
        'addButton': 'addButton.template',
        'openModal': 'openModal.template',
        'rest': 'rest.template'
    };

    if (templateMap[type]) {
        editor.edit(editBuilder => {
            let content = generators.getTemplateContent(templateMap[type]);
            editBuilder.insert(position, content);
        }).then(success => {
            if (success) {
                vscode.window.showInformationMessage('代码块插入成功！');
            } else {
                vscode.window.showErrorMessage('代码块插入失败');
            }
        });
    } else {
        vscode.window.showErrorMessage('不支持的模板类型');
    }
}

module.exports = createAmixCode