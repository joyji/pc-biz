<docs>
---
    order: 0
    title:
        zh-CN: 简单的用法
        en-US: Basic 
---
    
## zh-CN
    
简单的倒计时
</docs>
<template>
        <component :is="renderCountDown"/>
</template>
<script setup lang="jsx">
    import { CountDown } from '../../components';
    const renderCountDown=()=>{
        return(
            <CountDown count={9}/>
        )
    }
</script>