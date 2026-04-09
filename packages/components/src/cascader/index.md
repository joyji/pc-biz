---
category: Components
type: 数据录入
title: Cascader
subtitle: 级联选择
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*tokLTp73TsQAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*5-ArSLl5UBsAAAAAAAAAAAAADrJ8AQ/original
---

级联选择框。

## 何时使用

- 需要从一组相关联的数据集合进行选择，例如省市区，公司层级，事物分类等。
- 从一个较大的数据集合中进行选择时，用多级分类进行分隔，方便选择。
- 比起 Select 组件，可以在同一个浮层中完成选择，有较好的体验。

## API

| 属性 | 说明 | 类型 | 默认值 | 版本 |
| --- | --- | --- | --- | --- |
| labelField | 作为label的字段 | String | `'name'` |  |
| valueField | 作为value的字段 | String | `'code'` |  |
| options | 可选项数据源 | Array | `[]` |  |
| item | 组件的模板数据 | Object |  |  |
| id |  | String |  |  |
| param | 请求可选项数据所必需的参数 | Object |  |  |
| isTable | 如果值为true，表示该控件用在列表上 | Boolean |  |  |
| style | 自定义样式 | Object |  |  |
| readOnly | 是否只读 | Boolean |  |  |
| reading | 是否是只读文本 | Boolean |  |  |
| value | 组件的值 | String |  |  |
| valuenullholder | 值为空时的占位符，在isTable为false有效 | String |  |  |
| onChange | 改变组件的值时触发事件 | Function |  |  |
| setFormState | 设置表单状态的函数（内部使用） | Function |  |  |
| className | 自定义类名 | String |  |  |
| disabledcontainer | 悬浮框弹出时,是否自动调整位置 | Boolean | true |  |
| containerId | 容器的id,用于指定组件作用的父级容器 | String |  |  |
| dataFormDictTree | 自定义后端数据请求 | String | `'/dataform/element-dict-tree'` |  |
