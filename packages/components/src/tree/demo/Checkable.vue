<docs>
---
order: 19
title:
  zh-CN: 基本用法
---

## zh-CN

简单的树形控件。

</docs>
<template>
 <component :is='renderTree'></component>
</template>
<script lang='jsx' setup>
const { proxy } = getCurrentInstance();
const _this = proxy;
const props = defineProps({});
const state = reactive({});
const dataSource =  [{
    "children": [{
        "children": null,
        "value": {
            "code": "10101",
            "name": "1-1-1",
            "nameI18nCode": null,
            "sortCode": "1010",
            "value": "1-1-1",
            "enabled": "Y",
        }
    }, {
        "children": null,
        "value": {
            "code": "10102",
            "name": "1-1-2",
            "nameI18nCode": null,
            "sortCode": "1020",
            "value": "1-1-2",
            "enabled": "Y",
        }
    }],
    "value": {
        "code": "1010",
        "name": "1-1",
        "nameI18nCode": null,
        "sortCode": "1010",
        "value": "1-1",
        "enabled": "Y",
    }
    }, {
    "children": [{
    "children": null,
    "value": {
        "code": "10201",
        "name": "1-2-1",
        "nameI18nCode": null,
        "sortCode": "1010",
        "value": "1-2-1",
        "enabled": "Y",
    }
    }, {
    "children": null,
    "value": {
        "code": "10202",
        "name": "1-2-2",
        "nameI18nCode": null,
        "sortCode": "1020",
        "value": "1-2-2",
        "enabled": "Y",
    }
    }],
    "value": {
    "code": "1020",
    "name": "1-2",
    "nameI18nCode": null,
    "sortCode": "1020",
    "value": "1-2",
    "enabled": "Y",
    }
    }, {
    "children": null,
    "value": {
    "code": "1030",
    "name": "1-3",
    "nameI18nCode": null,
    "sortCode": "1020",
    "value": "1-3",
    "enabled": "Y",
    }
}]
const onCheck = (keys) => {
    Message.info(keys.join(','));
}
const renderTree = () => {
 return (<Tree
                checkable
                onCheck={(keys)=>onCheck(keys)}
                defaultExpandedKeys={['1010']}
                dataSource={dataSource}
                nodeTitle="value.name"
                nodeKey="value.code"
                childrenKey="children"
                size="medium"
            />)
}
</script>