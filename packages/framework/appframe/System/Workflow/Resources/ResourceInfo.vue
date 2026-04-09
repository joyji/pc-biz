<!--
 * @Author: rhuang
 * @Date: 2022-05-07 09:32:29
 * @LastEditTime: 2022-05-07 10:06:02
 * @LastEditors: rhuang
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
  resourceId: String,
  resourceListRefresh: Function,
  contextPath:String,
})
const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('procDefKey', props.procDefKey)
  _this.voInfo.setValue('resourceId', props.resourceId)
}

const saveInfo = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.info(langData.base.appframe.system.saveFailed)
    } else {
      props.resourceListRefresh && props.resourceListRefresh()
    }
    cb(err, values)
  })
}

const render = () => {
  return (
      <DetailInfo
          dataFormId="workflow-WorkflowResourceInfo"
          params={{
            resourceId: props.resourceId,
            procDefKey: props.procDefKey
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
