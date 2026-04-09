---
category: Components
type: 数据展示
title: Tabs
subtitle: 标签页
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*BrFMQ5s7AAQAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*Lp1kTYmSsgoAAAAAAAAAAAAADrJ8AQ/original
---

选项卡切换组件。

## API

| 属性 | 说明 | 类型 | 默认值 | 版本 |
| --- | --- | --- | --- | --- |
| tabName | TabPane中tab的属性值 | String | 'tab' |  |
| keyName | TabPane中key的属性值 | String | 'key' |  |
| compName | TabPane中content的属性值 | String | 'content' |  |
| offsetTop | 用于计算tabPanel内容区域的高度 | Number | 0 |  |
| options | 标签项 | Array | `() => []` |  |
| activeKey | 当前激活 tab 面板的 key | String |  |  |
| defaultActiveKey | 初始化选中面板的 key，如果没有设置 activeKey | String |  |  |
| didMount | 组件加载完成回调函数 | Function |  |  |
| forceRender | 是否强制更新 | Boolean | `false` |  |
| closable | 是否允许关闭tab | Boolean | `true` |  |
| children | tab卡片内容 | Array |  |  |
| onTabsChange | tabs改变时回调函数 | Function |  |  |
| tabPosition | 页签位置，可选值有 top right bottom left | String |  |  |
| type | 页签的基本样式，可选 line、card editable-card 类型 | String | 'line' |  |
