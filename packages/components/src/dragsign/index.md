---
category: Components
type: 数据录入
title: Upload
subtitle: 文件上传
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*xXA9TJ8BTioAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*3OpRQKcygo8AAAAAAAAAAAAADrJ8AQ/original
---

Upload组件用来进行对文件从本地上传到服务器时使用.可用于列表中和详情页面,也可用与自定义页面的使用。

## 使用方式
~~~jsx
<Upload name={"导入"} action={`url`}  onChange={this.upload}/>
~~~

## API

| 属性 | 说明 | 类型 | 默认值 | 版本 |
| --- | --- | --- | --- | --- |
| type | 上传图标 | String | 'Icon-Btn-Upload-4' |  |
| showUploadList | 是否展示 uploadList, 可设为一个对象 | Boolean | `false` |  |
| classType | 按钮类型 | String | 'thirdly' |  |
| fileList | 已经上传的文件列表（受控） | Array | `() => []` |  |
| status | 上传状态 | Boolean |  |  |
| action | 上传的地址 | String |  |  |
| disable | 是否禁用 | String or Boolean |  |  |
| onChange | 值改变时的回调函数 | Function |  |  |
| name | 按钮标题 | String |  |  |
| buttonType | 上传按钮样式类型 | String |  |  |
| listType | 上传列表的内建样式，支持三种基本样式 text, picture 和 picture-card | String |  |  |
| beforeUpload | 上传文件之前的钩子 | Function |  |  |
| number | 能够上传的最大文件数 | Number |  |  |
| customDocumentSuffix | 接受上传的文件类型 | String |  |  |
| didMount | 上传组件加载时的回调函数 | Function |  |  |
| fileListNumber | 最大上传文件数量 | Number |  |  |
| handleManualRemove | 移除文件时的回调 | Function |  |  |
| onClick | 点击事件 | Function |  |  |
