---
category: Components
subtitle: 选择器
type: 数据录入
title: Select
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*zo76T7KQx2UAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*5oPiTqPxGAUAAAAAAAAAAAAADrJ8AQ/original
---

下拉选择器。

## 何时使用

- 弹出一个下拉菜单给用户选择操作，用于代替原生的选择器，或者需要一个更优雅的多选器时。
- 当选项少时（少于 5 项），建议直接将选项平铺，使用 [Radio](/components/radio/) 是更好的选择。

## API

| 属性 | 说明 | 类型 | 默认值 | 版本 |
| --- | --- | --- | --- | --- |
| optionField | 指定可选项标识字段，作用等效于主键 | String | 'code' |  |
| optionName | 指定可选项名称字段 | String | 'name' |  |
| options | 可选项数据源 | Array |  |  |
| value | 组件的值 | String | null |  |
| reading | 是否是只读文本 | Boolean |  |  |
| readOnly | 是否只读 | Boolean |  |  |
| optionDisabled | 包含禁用字段的可选项数据源 | Array |  |  |
| style | 自定义样式 | Object |  |  |
| disabledcontainer | 悬浮框弹出时,是否自动调整位置 | Boolean or String | true |  |
| record |  | Object |  |  |
| majorKey | 主键 | String |  |  |
| containerId | 容器的id,用于指定组件作用的父级容器 | String |  |  |
| onChange | 值改变时的回调函数 | Function |  |  |
| placeholder | 输入框占位符 | String |  |  |
| isTable | 如果值为true，表示该控件用在列表上 | Boolean |  |  |
| valuenullholder | 如果值为true，表示该控件用在列表上 | String |  |  |
| item | 组件的数据模板 | Object |  |  |
| setFormState | 设置表单状态的函数（内部使用) | Function |  |  |
| className | 自定义样式名 | String |  |  |
| placement | 选择框弹出的位置 | String |  |  |
