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
    <component :is="renderDateRangePicker"/>
</template>
<script setup lang="jsx">
import { DateRangePicker } from '../../components';
    const  renderDateRangePicker=()=>{
    return(
        <DateRangePicker/>
    )
}
</script>