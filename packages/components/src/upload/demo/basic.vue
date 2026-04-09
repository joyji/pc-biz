<docs>
---
order: 19
title:
  zh-CN: 基本用法
---

## zh-CN

文件上传。

</docs>
<template>
 <component :is='renderUpload'></component>
</template>
<script lang='jsx' setup>
const { proxy } = getCurrentInstance();
const _this = proxy;
const props = defineProps({});
const state = reactive({});
const renderUpload = () => {
 return (<div>
                <Upload
                    name={"导入"}
                    action={'url'}
                />
            </div>)
}
</script>