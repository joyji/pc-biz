<!--
 * @Author: swei1 swei1@amarsoft.com
 * @Date: 2023-12-07 14:24:46
 * @LastEditors: swei1 swei1@amarsoft.com
 * @LastEditTime: 2023-12-08 11:53:04
 * @FilePath: /roface_vue/src/App.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <router-view v-slot="{Component}">
    <component :is="Component"></component>
  </router-view>
</template>
<script lang="jsx" setup>

onMounted(() => {
  document.getElementById('loading').style.display = "none";
})
</script>

<style lang="less">
@import url('ant-design-vue/dist/reset.css');
</style>
