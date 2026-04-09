---
category: Components
type: 数据录入
title: RadioBox
subtitle: 单选框
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*BrFMQ5s7AAQAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*Lp1kTYmSsgoAAAAAAAAAAAAADrJ8AQ/original
---

单选框组合。

## 使用方式
~~~jsx
<RadioBox options={options} optionName="name" optionField="code" />
~~~

## API

| 属性 | 说明 | 类型 | 默认值 | 版本 |
| --- | --- | --- | --- | --- |
| customer | 是否使用自定义样式（默认表单设置的样式） | Boolean | `false` |  |
| placeholder | 输入框占位符 | String | `''` |  |
| readOnly | 是否只读 | Boolean |  |  |
| reading | 是否是只读文本 | Boolean |  |  |
| compPrefix | 前缀组件对象 | String |  |  |
| suffix | 后缀，可以是字符串或对象 | String or Object |  |  |
| style | 自定义样式 | Object |  |  |
| item | 组件的数据模板 | Object |  |  |
| isTable | 如果值为true，表示该控件用在列表上 | Boolean |  |  |
| valuenullholder | 值为空时的占位符，在isTable为false有效 | String |  |  |
| decimalDigits | 小数位数 | Number |  |  |
| maxLength | 最大长度 | Number |  |  |
| multiplier | 乘数 | Number |  |  |
| onBlur | 失去焦点时的回调函数 | Function |  |  |
| onChange | 值改变时的回调函数 | Function |  |  |
| onValueChange | 值改变时的回调函数（用于内部处理） | Function |  |  |
| value | 组件的值 | String or Number |  |  |
| setFormState | 设置表单状态的函数（内部使用） | Function |  |  |
