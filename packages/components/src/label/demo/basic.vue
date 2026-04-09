<docs>
---
    order: 0
    title:
         zh-CN: 基本用法
         en-US: Basic 
---
        
## zh-CN
        
图片预览
</docs>
<template>
    <component :is="renderIframe"/>
</template>
<script setup lang="jsx">
import { Label ,Input} from '../../components';

    
    const  renderIframe=()=>{
    return(
        <Label>
            <Input/>
        </Label>
    )
}
</script>