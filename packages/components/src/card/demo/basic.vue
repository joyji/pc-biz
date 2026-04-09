<docs>
---
order: 0
title:
  zh-CN: 典型卡片
  en-US: Basic card
---

## zh-CN

包含标题、内容、操作区域。
可通过设置size为`default`或者`small`，控制尺寸

## en-US

A basic card containing a title, content and an extra corner content.
Supports two sizes: `default` and `small`.
</docs>

<template>
  <component :is="renderBasic"/>
</template>
<script setup lang="jsx">
import { Card } from '../../components';

  const renderBasic = ()=>{
    return (
       <Card legend={'卡片标题'} showArrow  expanded>
        <div style={{height:'200px',border:'1px solid black'}}>
          普通卡片效果
        </div>
       </Card>
 
    ) 
  }
</script>