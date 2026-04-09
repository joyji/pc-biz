---
category: Components
type: 数据录入
title: DatePicker
subtitle: 日期选择框
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*xXA9TJ8BTioAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*3OpRQKcygo8AAAAAAAAAAAAADrJ8AQ/original
---

输入或选择日期的控件。

## 何时使用

当用户需要输入一个日期，可以点击标准输入框，弹出日期面板进行选择。

## API

| 属性 | 说明 | 类型 | 默认值 | 版本 |
| --- | --- | --- | --- | --- |
| format | 自定义日期格式 | String | `YYYY-MM-DD` |  |
| reading | 是否是只读文本 | Boolean |  |  |
| readOnly | 是否只读 | Boolean |  |  |
| placeholder | 输入框占位符 | String |  |  |
| style | 自定义样式 | Object |  |  |
| isTable | 如果值为true，表示该控件用在列表上 | Boolean |  |  |
| valuenullholder | 值为空时的占位符，在isTable为false有效 | String |  |  |
| suffix | 后缀 | String |  |  |
| searchdatepicker | `true`时，宽度默认301px | String |  |  |
| locale | 本地化 | String |  |  |
| item | 组件的模板数据 | Object |  |  |
| value | 组件的值 | String |  |  |
| setFormState | 设置表单状态的函数（内部使用） | Function |  |  |
| className | 自定义样式名 | String |  |  |
| containerId | 容器的id,用于指定组件作用的父级容器 | String |  |  |
| disabledcontainer | 悬浮框弹出时,是否自动调整位置 | Boolean | true |  |
| onChange | 改变组件的值时触发事件 | Function |  |  |
