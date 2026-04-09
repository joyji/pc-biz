<!--
 * @Author: xhan4
 * @Date: 2022-05-13 16:45:37
 * @LastEditTime: 2022-05-13 17:23:31
 * @LastEditors: xhan4
 * @Description: DetectorItemDetail
-->
<template>
  <component :is="_renderDetectorItemDetail"/>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  refresh: Function,
  detectorCode: String,
  itemCode: String
})
const state = reactive({
  detectorCode: props.detectorCode,
  itemCode: props.itemCode
})

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('detectorCode', state.detectorCode)
}

const detectorItemInfoSave = (cb, param) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.configuration.saveFailed)
    } else {
      // _this.$refresh()
    }
    cb(err, values)
  }, param)
}

const _renderDetectorItemDetail = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="configuration-DetectorInfo"
            formReady={formReady}
            params={{detectorCode: props.detectorCode, itemCode: state.itemCode}}
        />
      </div>
  )
}
defineExpose({
  detectorItemInfoSave
})
</script>
<style lang="less">

</style>
