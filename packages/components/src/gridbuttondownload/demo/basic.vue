<docs>
---
    order: 0
    title:
         zh-CN: 基本用法
         en-US: Basic 
---
        
## zh-CN
        
下载按钮
</docs>
<template>
    <component :is="renderGridButtonDownload"/>
</template>
<script setup lang="jsx">
import { DataTable,Fieldset ,GridButtonDownload} from '../../components';

    
    const  renderGridButtonDownload=()=>{
    return(
        <div>
          <GridButtonDownload/>
        </div>
    )
}
</script>