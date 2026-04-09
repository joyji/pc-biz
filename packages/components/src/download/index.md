---
category: Components
type: 通用
title: Download
subtitle: 文件下载
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*xXA9TJ8BTioAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*3OpRQKcygo8AAAAAAAAAAAAADrJ8AQ/original
---

文件下载


## 使用方式

```jsx
<Download action={`url`} name={""} buttonType={'a'}/>
```

## API

| 属性 | 说明 | 类型 | 默认值 | 版本 |
| --- | --- | --- | --- | --- |
| type | 下载文件请求方式 | String | 'get' |  |
| params | 下载文件时需要的参数 | Object |  |  |
| name | 发到后台的文件参数名，下载按钮名 | String |  |  |
| beforeDownload | 下载前判断是否有文件可下载 | Function |  |  |
| action | 必选参数, 下载地址 | String |  |  |
| buttonType | 下载按钮类型 | String |  |  |
| disable | 是否禁用下载按钮 | Boolean |  |  |
