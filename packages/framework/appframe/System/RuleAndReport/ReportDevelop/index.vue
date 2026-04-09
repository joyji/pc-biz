<!--
 * @Author: xhan4
 * @Date: 2022-05-23 10:22:10
 * @LastEditTime: 2022-05-23 10:24:35
 * @LastEditors: xhan4
 * @Description: ReportDevelop
-->
<template>
  <component :is='_renderReportDevelop'></component>
</template>

<script lang="jsx" setup>
import {Iframe} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({})
const attrs = useAttrs()
const state = reactive({})

const _renderReportDevelop = () => {
  return (<Iframe {...props} {...attrs} allowNewWindow={true}
                  url={_this.$rest.getRequestURL('/ureport/designer')}></Iframe>)
}
</script>
<style lang='less'>

</style>
