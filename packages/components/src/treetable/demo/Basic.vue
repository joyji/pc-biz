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
 <component :is='render'></component>
</template>
<script lang='jsx' setup>
const { proxy } = getCurrentInstance();
const _this = proxy;
const props = defineProps({});
const state = reactive({});
const render = () => {
 return (<div>Test</div>)
}
</script>