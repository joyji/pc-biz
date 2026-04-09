<docs>
---
order: 19
title:
  zh-CN: 基本用法
---

## zh-CN

 地址选择器。

</docs>
<template>
 <component :is='renderTabs'></component>
</template>
<script lang='jsx' setup>
import {AddressPicker} from '../../index.js'
const { proxy } = getCurrentInstance();
const _this = proxy;
const props = defineProps({});
const state = reactive({});
const handleChange = (value) => {
    console.log('当前值：',value);
};
const renderTabs = () => {
 return (<div>
            AddressPicker
            </div>)
}
</script>