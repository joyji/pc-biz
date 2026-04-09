<docs>
---
order: 19
title:
  zh-CN: 基本用法
---

## zh-CN

简单的单选框。

</docs>
<template>
 <component :is='renderRadioBox'></component>
</template>
<script lang='jsx' setup>
const { proxy } = getCurrentInstance();
const _this = proxy;
const props = defineProps({});
const state = reactive({});
const options = [
    { code: 1, name: '1' },
    { code: 2, name: '2' },
    { code: 3, name: '3' },
    { code: 4, name: '4' },
]
const renderRadioBox = () => {
 return (<RadioBox options={options}
                optionName="name"
                optionField="code"
                value={1}
                enableCancel={true}
            />)
}
</script>