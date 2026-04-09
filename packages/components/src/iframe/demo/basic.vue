<docs>
---
    order: 0
    title:
         zh-CN: 基本用法
         en-US: Basic 
---
        
## zh-CN
        
容器
</docs>
<template>
    <component :is="renderIframe"/>
</template>
<script setup lang="jsx">
import { DataTable,Iframe } from '../../components';

    
    const  renderIframe=()=>{
    return(
        <div>
        <Iframe url='https://2x.antdv.com/components/auto-complete-cn'>
         
        </Iframe>
        </div>
    )
}
</script>