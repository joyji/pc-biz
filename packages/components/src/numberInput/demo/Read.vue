<docs>
---
order: 19
title:
  zh-CN: 只读模式/只读文本
---

## zh-CN

可通过readonly属性设置只读模式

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
 return (<div>
        <NumberInput readOnly={true} suffix={'$'}  item={{dataType: 'Integer'}} value={'9999'}/>
        <Divider/>
        <NumberInput reading={true} compPrefix={'基本收入'} suffix={'$'}  item={{dataType: 'Integer'}} value={'9999'}/>
      </div>)
}
</script>