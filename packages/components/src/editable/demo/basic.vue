<docs>
---
    order: 0
    title:
         zh-CN: 基本用法
         en-US: Basic 
---
        
## zh-CN
        
可编辑表格
</docs>
<template>
    <component :is="renderEditTable"/>
</template>
<script setup lang="jsx">
import { EditTable } from '../../components';
    const  renderEditTable=()=>{
    return(
        <div>
         <EditTable           
            demo
            dataFormId="demo-BeanPersonList"
            editMode={true}
            />
        </div>
    )
}
</script>