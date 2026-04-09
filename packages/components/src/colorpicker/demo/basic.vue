<docs>
---
 order: 0
 title:
    zh-CN: 简单的用法
    en-US: Basic
---

## zh-CN

简单的颜色选择器
</docs>
<template>
    <component :is="renderColorPicker"/>
</template>
<script setup lang="jsx">
import { ColorPicker } from '../../components';
const renderColorPicker=()=>{
    return(
        <ColorPicker/>
    )
}
</script>