<docs>
---
    order: 0
    title:
         zh-CN: 基本用法
         en-US: Basic 
---
        
## zh-CN
        
带标题容器
</docs>
<template>
    <component :is="renderFieldset"/>
</template>
<script setup lang="jsx">
import { DataTable,Fieldset } from '../../components';

    
    const  renderFieldset=()=>{
    return(
        <div>
        <Fieldset  legend={'标题'}>
            <DataTable
              demo
              dataFormId="demo-BeanPersonList"
              majorKey="id"
            />
        </Fieldset>
        </div>
    )
}
</script>