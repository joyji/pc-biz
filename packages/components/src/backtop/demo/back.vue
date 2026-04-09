<docs>
  
---
  order: 0
  title:
    zh-CN: 基本用法
---
## zh-CN

回到顶部按钮
</docs>
<template>
    <component :is="renderBackTop "/>
</template>
<script setup lang="jsx">
  const renderBackTop = ()=>{
  return <BackTop/>;
  }
</script>