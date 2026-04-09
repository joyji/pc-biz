<!--
 * @Author: rhuang
 * @Date: 2022-05-07 09:32:06
 * @LastEditTime: 2023-12-08 10:38:45
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  procDefKey: String,
  bomId: String,
  paramListRefresh: Function,
  contextPath:String,
})
const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('procDefKey', props.procDefKey)
  _this.voInfo.setValue('bomId', props.bomId)
}

const saveInfo = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      props.paramListRefresh && props.paramListRefresh()
    }
    cb(err, values)
  })
}

const render = () => {
  return (
      <DetailInfo
          dataFormId="workflow-WorkflowParamsInfo"
          params={{
            procDefKey: props.procDefKey,
            bomId: props.bomId
          }}
          formReady={formReady}
          contextPath={props.contextPath}
      />
  )
}

defineExpose({
  saveInfo
})
</script>
<style lang="">

</style>
