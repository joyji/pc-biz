<docs>
---
    order: 0
    title:
         zh-CN: 基本用法
         en-US: Basic 
---
        
## zh-CN
        
简单富文本
</docs>
<template>
    <component :is="renderEasyRichText"/>
</template>
<script setup lang="jsx">
import { EasyRichText } from '../../components';
    const  renderEasyRichText=()=>{
    return(
        <div><EasyRichText /></div>
    )
}
</script>