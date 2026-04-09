<!--
 * @Author: xhan4
 * @Date: 2022-03-29 10:46:56
 * @LastEditTime: 2023-12-08 10:13:34
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:按钮及调用
-->
<template>
  <component :is="_renderButtonCase"/>
</template>
<script lang="jsx" setup>
import CommonIconList from '../../Layout/Icon/CommonIconList.vue'
const _renderButtonCase = () => {
  return (
     <CommonIconList/>
  )
}
</script>
<style lang="">

</style>
