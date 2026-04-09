<docs>
---
order: 0
title:
en-US: Basic Usage
zh-CN: 基本用法
---

## zh-CN

简单表单

## en-US

Simple table with actions.
</docs>

<template>
  <component :is="renderDataTable"/>
</template>
<script lang="jsx" setup>
import infoData from './infoData'
const renderDataTable = () => {
  return  <DetailInfo
      disabledContainer={false}
      data={infoData}
      dataFormId=""
  />
}
</script>

