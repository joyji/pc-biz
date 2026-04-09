<docs>
---
order: 19
title:
  zh-CN: 基本用法
---

## zh-CN

基本使用，可输入纯数字，设置前后置标签。

</docs>
<template>
 <component :is='renderNumberInput'></component>
</template>
<script lang='jsx' setup>
const { proxy } = getCurrentInstance();
const _this = proxy;
const props = defineProps({});
const state = reactive({});
const renderNumberInput = () => {
 return (<NumberInput compPrefix={'基本收入'} suffix={'$'}  item={{dataType: 'Integer'}} value={'9999'}/>)
}
</script>