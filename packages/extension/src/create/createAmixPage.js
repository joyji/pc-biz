/*
 * @Author: swei1 swei1@amarsoft.com
 * @Date: 2024-02-05 16:37:58
 * @LastEditors: swei1 swei1@amarsoft.com
 * @LastEditTime: 2024-02-07 16:01:55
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
async function createAmixPage(uri, type) {
    const quickPick = vscode.window.createQuickPick();
    const inputBox = vscode.window.createInputBox();

    const step1 = async () => {
        const options = [{
                label: '列表',
                value: 'Datatable'
            },
            {
                label: '可编辑列表',
                value: 'EditTable'
            },
            {
                label: '树形列表',
                value: 'TreeTable'
            },
            {
                label: '详情',
                value: 'DetailInfo'
            }
        ];
        quickPick.items = options;
        inputBox.placeholder = '请选择页面类型';
        quickPick.title = 'Step 1: 请选择页面类型';
        quickPick.show();
        return new Promise((resolve) => {
            quickPick.onDidChangeSelection(([selectedItem]) => {
                if (selectedItem) {
                    resolve(selectedItem);
                }
            });
        });
    }

    const step2 = async (selectedOption) => {
        inputBox.title = `Step 2: 已选择页面类型 - ${selectedOption.label}`;
        inputBox.prompt = '请输入页面文件名称';
        inputBox.placeholder = '请输入页面文件名称';
        inputBox.show();
        return new Promise((resolve) => {
            inputBox.onDidAccept(() => {
                resolve(inputBox.value);
            });
        });
    }
    try {
        const selection = await step1();
        if (!selection) {
            return;
        }
        const val = await step2(selection);

        if (val.length === 0) {
            logger('error', '页面文件名称不能为空!');
            throw new Error('页面文件名称不能为空!');
        }

        quickPick.dispose();
        inputBox.dispose();
        const componentName = val;
        const componentDir = generators.createComponentDir(uri, componentName);
        const moduleType = selection.value;
        if (moduleType === 'Datatable') {
            await generators.createDatatable(componentDir, componentName, type);
        } else if (moduleType === 'EditTable') {
            await generators.createEditTable(componentDir, componentName, type);
        } else if (moduleType === 'TreeTable') {
            await generators.createTreeTable(componentDir, componentName, type);
        } else if (moduleType === 'DetailInfo') {
            await generators.createInfo(componentDir, componentName, type);
        }
        logger('success', '页面创建成功!');
        vscode.window.showInformationMessage('页面创建成功!');
    } catch (err) {
        logger('error', err.message);
        vscode.window.showErrorMessage('创建页面时出现错误：' + err.message);
    }
}

module.exports = createAmixPage