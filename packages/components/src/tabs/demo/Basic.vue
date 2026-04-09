<docs>
---
order: 19
title:
  zh-CN: 基础标签页
---

## zh-CN

 选项卡切换组件,提供平级的区域将大块内容进行收纳和展现，保持界面整洁
      setActiveTab(key)
      打开指定tab。
          key：tab 面板的 key
          options 数组项数据格式(数组项是一个对象)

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
 return (<Tabs options={tabsOptions}/>)
}
</script>