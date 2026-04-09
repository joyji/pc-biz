<docs>
---
order: 0
title:
    zh-CN: 基本用法
    en-US: Basic
---
    
## zh-CN
    
   简单的 checkboxItem

</docs>
<template>
    <a-checkbox v-model:checked="checked">CheckboxItem</a-checkbox>
  </template>
  <script lang="ts" setup>
  import { ref } from 'vue';
  const checked = ref(false);
  </script>
  