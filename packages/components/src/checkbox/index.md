---
category: Components
subtitle: 多选框
type: 数据录入
title: Checkbox
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*DzgiRbW3khIAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*G3MjTYXL6AIAAAAAAAAAAAAADrJ8AQ/original
---

多选框。

## 使用方式

```jsx
<CheckBox optionName="name" optionField="code" >复选框</CheckBox>
```

## API

| 属性 | 说明 | 类型 | 默认值 | 版本 |
| --- | --- | --- | --- | --- |
| optionField | 作为value的字段 | String | `'code'` |  |
| optionName | 作为label的字段 | String | `'name'` |  |
| item | 组件的模板数据 | Object | `{}` |  |
| value | 组件的值 | String/Array |  |  |
| onChange | 改变组件的值时触发事件 | Function |  |  |
| style | 自定义样式 | Object |  |  |
| options | 可选项数据源 | Object |  |  |
| readOnly | 是否只读 | Boolean |  |  |
| reading | 是否是只读文本 | Boolean |  |  |
| disabled | 是否禁用 | Boolean |  |  |
| isTable | 如果值为true，表示该控件用在列表上 | Boolean |  |  |
| valuenullholder | 值为空时的占位符，在isTable为false有效 | String |  |  |
| optionDisabled | 包含禁用字段的可选项数据源 | Boolean |  |  |
| setFormState | 设置表单状态的函数（内部使用） | Function |  |  |