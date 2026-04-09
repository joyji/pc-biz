<docs>
---
    order: 0
    title:
         zh-CN: 基本用法
         en-US: Basic 
---
        
## zh-CN
        
上传图标
</docs>
<template>
    <component :is="renderGridIconUpload"/>
</template>
<script setup lang="jsx">
import { GridIconUpload} from '../../components';

    
    const  renderGridIconUpload=()=>{
    return(
        <div>
          <GridIconUpload/>
        </div>
    )
}
</script>