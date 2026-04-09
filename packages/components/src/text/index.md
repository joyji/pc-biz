---
category: Components
type: 数据录入
title: Text
subtitle: 单行文本框
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*BrFMQ5s7AAQAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*Lp1kTYmSsgoAAAAAAAAAAAAADrJ8AQ/original
---

单行文本。

## API

| 属性 | 说明 | 类型 | 默认值 | 版本 |
| --- | --- | --- | --- | --- |
| readOnly | 是否只读 | Boolean |  |  |
| reading | 是否是只读文本 | Boolean |  |  |
| style | 自定义样式 | Object |  |  |
| compPrefix | 前缀组件对象 | String |  |  |
| suffix | 后缀，可以是字符串或对象 | Object or String |  |  |
| item | 组件的数据模板 | Object |  |  |
| isTable | 如果值为true，表示该控件用在列表上 | Boolean |  |  |
| allowspace | 输入信息是否允许空格 | Boolean |  |  |
| value | 组件的值 | String or Number |  |  |
| placeholder | 输入框占位符 | String |  |  |
| valuenullholder | 值为空时的占位符，在isTable为false有效 | String |  |  |
| customLength | 自定义最大长度 | String |  |  |
| dataType | 数据类型 | String |  |  |
| onBlur | 失去焦点时的回调函数 | Function |  |  |
| onChange | 值改变时的回调函数 | Function |  |  |
| onValueChange | 值改变时的回调函数（用于内部处理） | Function |  |  |
| setFormState | 设置表单状态的函数（内部使用） | Function |  |  |