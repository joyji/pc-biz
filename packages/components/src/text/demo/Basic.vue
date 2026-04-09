<docs>
---
order: 19
title:
  zh-CN: 基本用法
---

## zh-CN

简单的文本框。

</docs>
<template>
 <component :is='renderRichText'></component>
</template>
<script lang='jsx' setup>
const { proxy } = getCurrentInstance();
const _this = proxy;
const props = defineProps({});
const state = reactive({});
const renderRichText = () => {
 return (<Text placeholder="Basic usage"/>)
}
</script>