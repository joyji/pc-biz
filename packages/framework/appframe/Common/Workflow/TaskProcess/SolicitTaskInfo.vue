<!--
 * @Author: rhuang
 * @Date: 2022-04-15 15:15:28
 * @LastEditTime: 2022-04-15 16:46:19
 * @LastEditors: rhuang
 * @Description: HistTaskPage
-->
<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import WorkflowTaskProcessor from '../WorkflowTaskProcessor/index'
import * as TaskResolve from "./TaskResolve";

const props = defineProps({
  refresh: Function,
  param: Object,
})
const _this = getCurrentInstance().proxy
let insThis = {}
onUnmounted(()=>{

})


insThis.common = null
const _ready = (a) => {
  insThis.common = a
}
const _buttonClick = (but,jsonData) => {
  // SRSignComment有可能不配置,或者配置其他名称的
  const SRSignComment = insThis.common.getSubRegionComponent('SRSignComment')
  let commonMessage = ''
  if (SRSignComment) {
    commonMessage = SRSignComment.getComment()
  }

  let param = props.param
  param = {
    ...param,
    ...jsonData,
    comment: commonMessage,
    openLoading: insThis.openLoading,
    closeLoading: insThis.closeLoading,
    flexTabs: _this.$flexTabs,
    callBack: () => {
      _this.$flexTabs.close(param.__id)
      // _this.$flexTabs.refresh(props.param.preId)
    }
  }
  but.action.includes('=>') ? eval(but.action)() : eval(but.action)
}
const render = () => {
  return (
      <WorkflowTaskProcessor
        buttonClick={_buttonClick}
        ready={_ready}
        reading
        {...props}
        isHistTaskPage={true}
        showSignComment={false}
        resourceUrl={'/workflow/resource/notifyTaskResource/' + (props.param.record.taskId !==undefined ? props.param.record.taskId : props.param.record.objectNo)}
        summaryUrl={'/workflow/query/workflowTask/' + (props.param.record.taskId !==undefined ? props.param.record.taskId : props.param.record.objectNo)}
        feedbackStatusUrl={`/workflow/process/feedbackStatus?taskId=${props.param.record.taskId !==undefined ? props.param.record.taskId : props.param.record.objectNo}`}
      />
  )
}

</script>
<style lang="">

</style>
