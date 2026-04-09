<!--
 * @Author: rhuang
 * @Date: 2022-04-18 14:11:46
 * @LastEditTime: 2023-12-08 11:18:11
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
  id: String,
  refresh: Function
})

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('id', props.id)
}

const summarySave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.common.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const render = () => {
  return (
      <DetailInfo
          dataFormId="configuration-WorkflowCommonCommentInfo"
          params={{id: props.id}}
          formReady={formReady}
      />
  )
}
</script>
<style lang="">

</style>
