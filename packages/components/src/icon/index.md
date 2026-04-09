---
category: Components
type: 通用
title: Icon
subtitle: 图标
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*PdAYS7anRpoAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*xEDOTJx2DEkAAAAAAAAAAAAADrJ8AQ/original
---

语义化的矢量图形。

## 使用方式
~~~jsx
<Icon type='earth'/>
<Icon type="Icon-Btn-Delete1" style={{ fontSize: '16px', color: '#08c' }}/>
~~~

## API

| 属性 | 说明 | 类型 | 默认值 | 版本 |
| --- | --- | --- | --- | --- |
| type | 图标类型 | String |  |  |
| disable | 是否禁用 | Boolean | `false` |  |
| class | 自定义样式名 | String |  |  |
| style | 自定义样式 | Object |  |  |

说明：
- 由于图标字体本质上还是文字，可以使用 style 和 className 设置图标的大小和颜色。
- type值参考案例中布局及组件下的图标库。

 *系统中支持type值图标参考位置:布局及组件->图标库
