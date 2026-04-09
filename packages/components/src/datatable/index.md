---
category: Components
type: 表格
title: DataTable
subtitle: 表格
tag: 常用
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*7sMiTbzvaDoAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*KPSEQ74PLg4AAAAAAAAAAAAADrJ8AQ/original
---

展示行列数据。

## 何时使用
- 当有大量结构化的数据需要展现时
- 当需要对数据进行排序、搜索、分页、自定义操作等复杂行为时

## API

|属性名|说明|类型|默认值|备注| 版本 |
|:---|:---|:---|:---|:---|:---|
|dataFormId|模板id，用于获取模板及数据|`string`|-|-| |
|params|请求参数，用于获取模板及数据|`object`|-|{paramId:18,taskId:12}|  |
|dataReady|DataTable实例，有数据|`Function(volist)`|-|dataReady={(volist)=>{}}|  |
|formReady|DataTable实例，无数据|`Function(volist)`|-|formReady={(volist)=>{}}|  |
|onBeforeRenderData|数据请求完成回调函数|`Function(dataSource)`|-|dataSource为模板请求回来的数据|  |
|size|表格及搜索框的大小(正常或迷你类型)|`string`|default|default：正常，small：迷你类型|  |
|dataTableType|列表展示类型|`string`|-|'group'时展示为分组列表|  |
|groupIdField|需要分组的属性|`string`|-|分组时特有属性|  |
|resizeable|拖动改变列表列宽|`boolean`|false|列有排序功能时暂不支持拖动|  |
|containerStyle|设置表格样式|`object`|-|{width:'100px',position:'relative'}}|  |
|hideAdBtn|是否隐藏高级查询|`boolean`|false|-|  |
|buttonFixed|悬浮按钮组及搜索框|`boolean`|false|-|  |
|enableButtonBar|是否展示按钮组|`boolean`|true|-|  |
|buttonOffsetTop|按钮组面板距离顶部的偏移量|`number`|56|-|  |
|buttonOffsetLeft|按钮组面板距离左部的偏移量|`number`|0|-|  |
|adSearchColumn|设置高级搜索展开时搜索内容的列数|`number`|-|-|  |
|clearBtn|设置高级搜索展开时是否显示清空按钮|`boolean`|false|-|  |
|editMode|是否开启编辑行|`boolean`|false|-|  |
|showPagination|是否分页|`boolean`|true|-|  |
|pageSize|每页条数|`number`|-|-|  |
|pageSizeOptions|分页器条目配置,指定每页可以显示多少条|`array`|['10', '20', '30', '40']|-|  |
|onPageChanged|翻页时回调函数|`Function(pagination)`|-|-|  |
|scroll|设置横向或纵向滚动，也可用于指定滚动区域的宽和高|`object`|-|可以设置为像素值，百分比，true 和 'max-content'|  |
|selectionType|列表项选择类型，multiple or single|`string`|single|-|  |
|type|多选/单选,checkbox or radio|`string`|checkbox|-|  |
|closeSelection|列表项是否可选|`boolean`|true|-|  |
|nowrap|列表内容过长强制不换行|`boolean`|true|可由profile.js中dataTableNowrap指定全局默认值|  |
|requestData|是否请求数据|`boolean`|true|常用于完全自定义模版内容|  |
|majorKey|列表项唯一识别码|`string`|\__key|-|  |
|mergeColumns|需要合并的列|`array`|-|\['gender'\]合并性别列|  |
|sortName|设置列表可排序,值为需要保存序号的字段|`string`|-|不传递则行不可拖动排序,数据没有对应序列号|  |
|simpleTable|是否是简单列表|`boolean`|false|值为true时,有关行修改的接口将失效,同时性能将有所提升|  |
|onSelectRow|获取鼠标点击选中记录的数据|`Function(key,row) => {}`|-|key是选中记录row中的一个字段|  |
|crossPageSelect|是否允许跨页选择|`boolean`|false|配合getAllSelectedRows接口使用|  |
|searchMultiple|是否允许跨页选择|`boolean`|false|***已废弃***,请使用新属性crossPageSelect|  |
|onChange|列值变动时回调函数|`Function(record,column)`|-|record(当前变动行),column(当前变动属性编码)|  |
|showTotal|分页器条目配置,是否显示数据总数|`boolean`|false|-|  |
|showQuickJumper|分页器条目配置,是否可以快速跳转至某页|`boolean`|false|-|  |
|showSizeChanger|分页器条目配置,是否可以改变 pageSize|`boolean`|true|-|  |
|disIndexColumn|是否隐藏筛选列|`boolean`|false|-|  |
|refactorData|重构数据函数|`Function(data)`|-|-|  |
|disabledContainer|单元格中组件悬浮框弹出时,是否自动调整位置|`boolean`|-|-|  |
|rowOnDoubleClick|双击行时回调函数|`Function(event, record)`|-|-|  |
|breadCrumbVisible|是否显示表头面包屑|`boolean`|false|-|  |
|breadCrumbList|面包屑数据集合|`Array`|[]|-|  |
|breadCrumbClick|面包屑单击事件|`Function(item)`|-|-|  |
