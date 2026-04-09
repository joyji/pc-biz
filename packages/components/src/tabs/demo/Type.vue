<docs>
---
order: 19
title:
  zh-CN: 标签页类型
---

## zh-CN

只有卡片样式的页签支持关闭选项。使用 closable={false} 禁止关闭

</docs>
<template>
 <component :is='renderTabs'></component>
</template>
<script lang='jsx' setup>
const { proxy } = getCurrentInstance();
const _this = proxy;
const props = defineProps({});
const state = reactive({});
const tabsOptions = [
    {
        tab: '标题一',
        key: 'one',
        content: '内容一'
    },
    {
        tab: '标题二',
        key: 'two',
        content: '内容二'
    },
    {
        tab: '标题三',
        key: 'three',
        content: '内容三'
    }
]
const renderTabs = () => {
 return (<div>
              <Tabs options={tabsOptions} type='editable-card'/>
              <Tabs options={tabsOptions} type='card'/>
            </div>)
}
</script>