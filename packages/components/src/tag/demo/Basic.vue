<docs>
---
order: 19
title:
  zh-CN: 基本用法
---

## zh-CN

基本标签的用法。

</docs>
<template>
 <component :is='renderTag'></component>
</template>
<script lang='jsx' setup>
const { proxy } = getCurrentInstance();
const _this = proxy;
const props = defineProps({});
const state = reactive({});
const renderTag = () => {
 return (<Tag>Tag 1</Tag>)
}
</script>