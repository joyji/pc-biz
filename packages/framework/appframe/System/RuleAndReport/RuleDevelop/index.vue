<!--
 * @Author: xhan4
 * @Date: 2022-05-23 10:25:13
 * @LastEditTime: 2022-05-23 10:26:42
 * @LastEditors: xhan4
 * @Description: RuleDevelop
-->
<template>
  <component :is='_renderRuleDevelop'></component>
</template>

<script lang="jsx" setup>
import {Iframe} from "@amix/components"


let _this  = getCurrentInstance().proxy

const props = defineProps({})
const state = reactive({})

const _renderRuleDevelop = () => {
  return (<Iframe url={_this.$rest.getRequestURL('/urule/frame')}></Iframe>)
}
</script>
<style lang='less'>

</style>
