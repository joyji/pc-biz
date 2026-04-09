<!--
 * @Author: xhan4
 * @Date: 2022-04-06 10:46:56
 * @LastEditTime: 2022-05-18 11:12:39
 * @LastEditors: xhan4
 * @Description:iframe的使用场景
-->
<template>
  <component :is="_renderIframeCase"/>
</template>
<script lang="jsx" setup>
import {Iframe} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({})
const attrs = useAttrs()
const _renderIframeCase = () => {
  return (<Iframe {...props} {...attrs} allowNewWindow={true}
                  url={_this.$rest.getRequestURL('/showcase/pageoffice/index')}/>)
}
</script>
<style lang="less">

</style>
