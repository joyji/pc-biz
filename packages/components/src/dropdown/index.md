---
category: Components
subtitle: 下拉菜单
type: 导航
title: Dropdown
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*mBBcQ6goljkAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*5qm4S4Zgh2QAAAAAAAAAAAAADrJ8AQ/original
---

向下弹出的列表。

## 何时使用

当页面上的操作命令过多时，用此组件可以收纳操作元素。点击或移入触点，会出现一个下拉菜单。可在列表中进行选择，并执行相应的命令。

- 用于收罗一组命令操作。
- Select 用于选择，而 Dropdown 是命令集合。

## 使用方式
~~~jsx
	<Dropdown
        overlay={renderMenu()}
        overlayClassName={`...`}
        getPopupContainer={(node) => node.parentNode}
        trigger={['click']}
        onOpenChange={onVisibleChange}
        open={true}
    >
~~~

## API

| 属性 | 说明 | 类型 | 默认值 | 版本 |
| --- | --- | --- | --- | --- |
| overlay | 菜单 | Object |  |  |
| options | 可选项数据源 | Array | `[]` |  |
| optionName | 指定可选项名称字段 | String |  |  |
| optionField | 指定可选项标识字段，作用等效于主键 | String |  |  |
| optionDisabled | 指定禁用字段的数组 | String |  |  |
| onClick | 点击事件 | Function |  |  |