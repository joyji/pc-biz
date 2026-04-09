<docs>
---
order: 0
title:
  zh-CN: 基本用法
  en-US: Type
---

## zh-CN

按钮的基本用法


</docs>
<template>
  <component :is="renderBasic"/>
</template>
<script setup lang="jsx">
  const renderBasic = ()=>{
    return (
      <div>
     <Button  type="primary">primary</Button>
      <Button  type="dashed" >dashed</Button>
      <Button  type="text" >text</Button>
      <Button  type="link" >link</Button>
      <Button danger>danger</Button>
      <Button disabled>disabled</Button>
      </div>

    )
  }
  const handleClick = () =>{
   alert(223)
 }
</script>
<style>
/*.code-box-demo{*/
/*  button{*/
/*    margin-right: 12px;*/
/*    margin-top: 6px;*/
/*  }*/
/*}*/

</style>
