<!--
 * @Author: rhuang
 * @Date: 2022-04-18 14:49:26
 * @LastEditTime: 2022-04-18 14:56:58
 * @LastEditors: rhuang
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import WorkflowTaskProcessor from '../WorkflowTaskProcessor'
import * as TaskResolve from "../TaskProcess/TaskResolve";

const props = defineProps({
  refresh: Function,
  param: Object,
  showSignComment:{
    type:Boolean,
    default:true,
  }
})
const state = reactive({
  feedbackMode: false
})
const _this = getCurrentInstance().proxy
_this.common = null
const _ready = (a) => {
  _this.common = a
}
const _buttonClick = (but,jsonData) => {
  let commonMessage = ''
  if (but.id !== 'WBViewFlowGraph') {
    commonMessage = _this.common.getSubRegionComponent('SRSignComment')?.getComment()
  }
  let param = props.param
  console.log(props.param)
  param = {
    ...param,
    ...jsonData,
    comment: commonMessage,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    flexTabs: _this.$flexTabs,
    common: _this.common,
    callBack: () => {
      _this.$flexTabs.close(param.__id)
      props.refresh && props.refresh(props.param.preId)
    }
  }
  but.action.includes('=>') ? eval(but.action)() : eval(but.action)
}

const _linkClick = (link, pageParam) => {
  return {
    ...link,
    name: pageParam.pageParam.custName ? `${pageParam.pageParam.custName}-${link.name}` : `${link.name}`
  }
}

const render = () => {
  console.log(props.param)
  return <WorkflowTaskProcessor
      buttonClick={_buttonClick}
      isProcInst={true}
      resourceUrl={'/workflow/resource/procInstResource/' + props.param.record.procId}
      summaryUrl={'/workflow/process/procInstResourceWorkflowTask/' + props.param.record.procId}
      ready={_ready}
      param={props.param}
      linkClick={_linkClick}
      showButtons={state.feedbackMode}
      showSignComment={props.showSignComment}
  />
}
</script>
<style lang="">

</style>
