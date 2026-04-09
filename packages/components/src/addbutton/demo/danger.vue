<docs>
---
order: 9
title:
  zh-CN: 危险按钮
  en-US: Danger Button
---

## zh-CN

在 2.2.0 之后，危险成为一种按钮属性而不是按钮类型。

## en-US

danger is a property of button after antd 2.2.0.

</docs>
<template>
  <component :is="renderDanger"/>
</template>
<script setup lang="jsx">
  const renderDanger = ()=>{
    return <AddButton danger  onClick={handleClick}>Danger</AddButton>
  }
  const handleClick = () =>{
   alert(223)
 }
</script>