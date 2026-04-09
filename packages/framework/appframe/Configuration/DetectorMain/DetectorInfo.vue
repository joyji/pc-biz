<!--
 * @Author: xhan4
 * @Date: 2022-05-13 16:41:34
 * @LastEditTime: 2023-12-08 11:29:29
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: DetectorInfo
-->
<template>
  <component :is="_renderDetectorInfo"/>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  refresh: Function,
  code: String
})
const state = reactive({
  code: props.code
})

const formReady = (voInfo) => {
  _this.voInfo = voInfo
}

const detectorListInfoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.configuration.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderDetectorInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="configuration-DetectorDetail"
            formReady={formReady}
            params={{code: state.code}}
        />
      </div>
  )
}
defineExpose({
  detectorListInfoSave
})
</script>
<style lang="less">

</style>
