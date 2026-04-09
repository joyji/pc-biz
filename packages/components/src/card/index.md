---
category: Components
type: 数据展示
title: Card
subtitle: 卡片
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*VXtCTp93KPAAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*a-8zR6rrupgAAAAAAAAAAAAADrJ8AQ/original
---

通用卡片容器

## 何时使用

最基础的卡片容器，可承载文字、列表、图片、段落，常用于后台概览页面。

## API

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| legend | 标题 | String | - |
| titleRequire | 标题样式是否存在 | Boolean | - |
| tabList | 页签标题列表 | Array | `[]` |
| showArrow | 卡片是否存在折叠功能 | Boolean | `true` |
| noCard | 卡片效果是否使用 | Boolean | - |
| cardHeightScreen | 卡片高度是否根据屏幕变化 | Boolean | - |
| activeTabKey | 当前激活页签的key | String | - |
| defaultActiveTabKey | 默认展示页签的key | String | - |
| expanded | 是否展开面板 | Boolean | - |
| style | 自定义样式 | Object | - |
| onTabChange | 页签切换的回调 | Function | - |

