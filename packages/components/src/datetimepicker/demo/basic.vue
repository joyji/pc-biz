<docs>
---
    order: 0
    title:
         zh-CN: 基本用法
         en-US: Basic 
---
        
## zh-CN
        
时间范围选择器
</docs>
<template>
    <component :is="renderDateTimePicker"/>
</template>
<script setup lang="jsx">
import { DateTimePicker } from '../../components';
    const  renderDateTimePicker=()=>{
    return(
        <DateTimePicker/>
    )
}
</script>