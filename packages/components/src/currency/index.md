---
category: Components
type: 数据录入
title: Currency
subtitle: 金额输入框
---

金额输入框。


## 使用方式

```jsx
<Currency value={value} />
```

## API

| 属性 | 说明 | 类型 | 默认值 | 版本 |
| --- | --- | --- | --- | --- |
| decimalDigits | 小数位数 | Number | `2` |  |
| multiplier | 乘数 | Number | `1` |  |
| customer | 是否为客户模式 | Boolean | `false` |  |
| placeholder | 输入框占位符 | String |  |  |
| reading | 是否是只读文本 | Boolean |  |  |
| readOnly | 是否只读 | Boolean |  |  |
| compPrefix | 前缀组件对象 | Object |  |  |
| suffix | 后缀，可以是字符串或对象 | String/Object |  |  |
| style | 自定义样式 | Object |  |  |
| item | 组件的数据模板 | Object |  |  |
| isTable | 如果值为true，表示该控件用在列表上 | Boolean |  |  |
| value | 组件的值 | Number |  |  |
| valuenullholder | 值为空时的占位符，在isTable为false有效 | String |  |  |
| onBlur | 失去焦点时的回调函数 | Function |  |  |
| onChange | 值改变时的回调函数 | Function |  |  |
| onValueChange | 值改变时的回调函数（用于内部处理） | Function |  |  |
| setFormState | 设置表单状态的函数（内部使用） | Function |  |  |