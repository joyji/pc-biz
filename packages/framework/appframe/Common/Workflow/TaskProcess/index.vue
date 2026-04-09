<!--
 * @Author: rhuang
 * @Date: 2022-04-14 14:07:47
 * @LastEditTime: 2022-05-07 16:20:49
 * @LastEditors: rhuang
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import WorkflowTaskProcessor from '../WorkflowTaskProcessor/index'
import * as TaskResolve from "./TaskResolve";

const props = defineProps({
  refresh: Function,
  param: Object
})
const state = reactive({})
const _this = getCurrentInstance().proxy
let insThis = {}
onUnmounted(()=>{

})


const _ready = (a) => {
  insThis.common = a
}
const _buttonClick = (but,jsonData) => {
  let commentMessage = insThis.common.getComment()
  let param = props.param
  param = {
    ...param,
    ...jsonData,
    comment: commentMessage,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    flexTabs: _this.$flexTabs,
    common: insThis.common,
    callBack: () => {
      _this.$flexTabs.close(param.__id)
      _this.$flexTabs.getTabs().map(mapItem => mapItem.__id).includes('Home') ? props.refresh&&props.refresh(props.param.preId) : _this.$flexTabs.goToTab()
    }
  }
  but.action.includes('=>') ? eval(but.action)() : eval(but.action)
}
const render = () => {
  return <WorkflowTaskProcessor
      param={props.param}
      ready={_ready}
      buttonClick={_buttonClick}
  />
}
</script>
<style lang="">

</style>
