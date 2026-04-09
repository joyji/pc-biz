<!--
 * @Author: xhan4
 * @Date: 2022-05-23 09:29:56
 * @LastEditTime: 2023-12-08 11:25:57
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: BatchJobExecutionDetail
-->
<template>
  <component :is='_renderBatchJobExecutionDetail'></component>
</template>

<script setup lang="jsx">
import { DetailInfo, Message } from "@amix/components"


let _this  = getCurrentInstance().proxy;
const props = defineProps({
  params: Object,
  refresh: Function
})
const state = reactive({
  jobExecutionId: props.params ? props.params.jobExecutionId : '0'
})

const formReady = (voInfo) => {
  _this.voInfo = voInfo
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const addSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.info(langData.base.appframe.BatchJobConsole.saveFailed + err + '!')
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderBatchJobExecutionDetail = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="system-BatchJobExecutionInfo"
            formReady={formReady}
            dataReady={dataReady}
            params={{jobExecutionId: state.jobExecutionId}}
            reading
        />
      </div>
  )
}
defineExpose({
  addSave
})
</script>
<style lang='less'>

</style>
