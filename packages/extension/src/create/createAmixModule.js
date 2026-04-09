/*
 * @Author: swei1 swei1@amarsoft.com
 * @Date: 2024-02-05 16:37:58
 * @LastEditors: swei1 swei1@amarsoft.com
 * @LastEditTime: 2024-02-07 15:54:55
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
async function createAmixModule(uri, type) {

  const quickPick = vscode.window.createQuickPick();
  const inputBox = vscode.window.createInputBox();
  const step1 = async () => {
    const options = [{
        label: '列表 + 详情',
        value: 'ListAndDetail'
      },
      {
        label: '多Tab列表 + 详情',
        value: 'TabListAndDetail'
      },
      {
        label: '左右列表 + 详情',
        value: 'HorizontalLists'
      },
      {
        label: '上下列表 + 详情',
        value: 'VerticalLists'
      }
    ];
    quickPick.items = options;
    quickPick.title = 'Step 1: 请选择模块类型';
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
    inputBox.title = `Step 2: 已选择模块类型 - ${selectedOption.label}`;
    inputBox.prompt = '请输入模块名称';
    inputBox.placeholder = '请输入模块名称';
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
      logger('error', 'Amix Module name can not be empty!');
      throw new Error('Amix Module name can not be empty!');
    }

    quickPick.dispose();
    inputBox.dispose();

    const moduleType = selection.value;
    const componentName = val;
    const componentDir = generators.createComponentDir(uri, componentName, true);

    let promises = [];

    switch (moduleType) {
      case 'ListAndDetail':
        promises = [
          generators.createList(componentDir, componentName, type),
          generators.createInfo(componentDir, componentName, type)
        ];
        break;
      case 'TabListAndDetail':
        promises = [
          generators.createTabList(componentDir, componentName, type),
          generators.createList(componentDir, 'Table1'),
          generators.createList(componentDir, 'Table2'),
          generators.createInfo(componentDir, 'Table1Info'),
          generators.createInfo(componentDir, 'Table2Info')
        ];
        break;
      case 'HorizontalLists':
        promises = [
          generators.createHorizontalLists(componentDir, componentName, type),
          generators.createList(componentDir, 'LeftTable'),
          generators.createList(componentDir, 'RightTable'),
          generators.createInfo(componentDir, 'LeftTableInfo'),
          generators.createInfo(componentDir, 'RightTableInfo')
        ];
        break;
      case 'VerticalLists':
        promises = [
          generators.createVerticalLists(componentDir, componentName, type),
          generators.createList(componentDir, 'TopTable'),
          generators.createList(componentDir, 'BottomTable'),
          generators.createInfo(componentDir, 'TopTableInfo'),
          generators.createInfo(componentDir, 'BottomTableInfo')
        ];
        break;
    }

    await Promise.all(promises);
    logger('success', 'Amix Module successfully created!');
    vscode.window.showInformationMessage('模块创建成功！');
  } catch (err) {
    logger('error', err.message);
    vscode.window.showErrorMessage('创建模块时出现错误：' + err.message);
  }
}

module.exports = createAmixModule