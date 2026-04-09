---
category: Components
type: 数据录入
title: Addresspicker
subtitle: 地址选择器
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*BrFMQ5s7AAQAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*Lp1kTYmSsgoAAAAAAAAAAAAADrJ8AQ/original
---

需要从一组相关联的数据集合进行选择，例如省市区，公司层级，事物分类等。 从一个较大的数据集合中进行选择时，用多级分类进行分隔，方便选择。 比起 Select 组件，可以在同一个浮层中完成选择，有较好的体验

## 使用方式
~~~jsx
 <AddressPicker disableSearch style={{width:'500px'}} onChange={handleChange}/>
~~~


## API

| 属性 | 说明 | 类型 | 默认值 | 版本 |
|---|---|---|---|---|
| id | | String | | |
| reading | 是否是只读文本 | Boolean | | |
| readOnly | 是否只读 | Boolean | | |
| item | 组件的数据模板 | Object | | |
| isTable | 如果值为true，表示该控件用在列表上 | Boolean | | |
| valuenullholder | 值为空时的占位符，在isTable为false有效 | String | | |
| onChange | 改变组件的值时触发事件 | Function | | |
| joint | | Boolean | true | |
| disableSearch | 是否可以搜索地址 | Boolean | false | |
| dictCode | 使用字典项类型 | String | 'District' | |
| value | 组件的值 | [String, Object] | '' | |
| dictItem | 字典项的请求 | String | '/base/dicts' | |
