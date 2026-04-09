<docs>
---
order: 10
title:
  zh-CN: 基本用法
---
## zh-CN

可配置保留几位小数，设置前后缀和只读模式/文本模式。


</docs>
<template>
  <component :is="render"/>
</template>
<script lang="jsx" setup>
  const render = () => {
    return <div>
        <Currency  decimalDigits={1} compPrefix={'基本收入'} suffix={'$'}   value={'9999'} />
        <Divider/>
        <Currency readOnly={true} decimalDigits={1} compPrefix={'基本收入'} suffix={'$'}   value={'9999'} />
        <Divider/>
        <Currency reading={true} decimalDigits={1} compPrefix={'基本收入'} suffix={'$'}   value={'9999'} />
    </div>
  }
</script>