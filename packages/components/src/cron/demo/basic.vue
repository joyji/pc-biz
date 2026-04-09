<docs>
---
    order: 0
    title:
        zh-CN: 简单的用法
        en-US: Basic 
---
    
## zh-CN
    
定时器
</docs>
<template>
        <component :is="renderCron"/>
</template>
<script setup lang="jsx">
    import { Cron } from '../../components';
    const changeNumber=()=>{
        console.log('changenumber');
    }
    const renderCron=()=>{
        return(
            <Cron onChange={changeNumber} expr={3}/>
        )
    }
</script>