<docs>
---
order: 0
title:
  zh-CN: 基本用法
  en-US: Basic
---
## zh-CN

直接使用Icon组件即可

</docs>

<template>
  <a-space>
    <component :is="renderIcon" />
  </a-space>
</template>
<script lang="jsx" setup>
const renderIcon = () => {
  return <Icon type='earth'/>
}
</script>