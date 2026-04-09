---
category: Components
type: 详情
title: DetailInfo
subtitle: 详情
tag: 常用
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*7sMiTbzvaDoAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*KPSEQ74PLg4AAAAAAAAAAAAADrJ8AQ/original
---

- 用于展示信息

- 对详情某项的各种操作

## 何时使用
- 当有表单信息需要展示时


## API

| 属性 | 说明 | 类型 | 默认值 | 版本 |
| --- | --- | --- | --- | --- |
| dataFormId | 表单id用于发送请求获取模版及数据 | String | '' |  |
| params | 请求参数 | Object | null |  |
| reading | 只读模式 | Boolean | false |  |
| formReady | 模版渲染完成事件 | Function | null |  |
| dataReady | 数据渲染完成事件 | Function | null |  |
| labelWidth | 表单标签宽度 | [Boolean, String] | false |  |
| saveMessageEnable | 是否显示保存成功及失败提示 | Boolean | true |  |
| disabledContainer | 菜单渲染到body还是父节点 | Boolean | true |  |
| buttonFixed | 按钮绝对定位 | Boolean | false |  |
| buttonOffsetTop | 按钮绝对定位时离顶部距离 | Number | 0 |  |
| buttonOffsetLeft | 按钮绝对定位时离左侧距离 | Number | 0 |  |
| defaultKeys | 默认选中的键 | Array | [] |  |
| defaultButton | 默认保存按钮 | Boolean | false |  |
| nodeColor | 节点颜色 | String | null |  |
| tableBorder | 表格边框 | Boolean | false |  |
| valueNullHolder | 空值显示 | String | '' |  |
| labelAlign | 标签对齐方式 | String | '' |  |
| navigationRight | 锚点是否展示在右侧 | Boolean | false |  |
| navigationLeft | 锚点是否展示在左侧 | Boolean | false |  |
| offsetTop | 锚点距顶部位置 | Number | 0 |  |
| offsetLeft | 锚点距左侧位置 | Number | 0 |  |
| formItemW | 表单项宽度 | String | '' |  |
| amixBuildwidth | 使用amixBuile自定义配置formItem宽度时需设置amixBuildWidth为true 否则默认等宽 | String | '' |  |
| didMount | 挂载完成事件 | Function | null |  |
| onValuesChange | 表单值修改监听事件 | Function | null |  |
| containerId | 定义DatePicker、cascader等组件的浮层的容器 | String | '' |  |
| compareColumn | 比较列 | Number | 0 |  |
| customLayout | 自定义布局，{customSpan: 0, exclude: []} | Object | null |  |
| dataFormMeta | 表单模版接口 | String | '/dataform/meta' |  |
| dataFormDataOne | 表单数据接口 | String | '/dataform/data/one' |  |
| dataFormInvoke | 自定义校验接口 | String | '/dataform/invoke' |  |
| dataFormDataOneSave | 自定义保存接口 | String | '/dataform/save/one' |  |
| dataFormDataOneValidate | 自定义校验接口 | String | '/dataform/validate/one' |  |
| data | 模版及数据 | Object | null |  |
