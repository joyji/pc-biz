<!--
 * @Author: xhan4
 * @Date: 2022-05-13 09:57:39
 * @LastEditTime: 2022-05-13 14:26:34
 * @LastEditors: xhan4
 * @Description: LatitudeSummary
-->
<template>
  <component :is="_renderLatitudeSummary"/>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const formReady = (voInfo) => {
  _this.voInfo = voInfo
}

const saveSummary = (cb) => {
  const data = _this.voInfo.getData()
  _this.voInfo.invoke('saveLatitude', data)
      .then((value) => {
        cb(null, value)
      }).catch(e => {
    _this.$Message.error(langData.base.appframe.common.saveFailed)
    cb(langData.base.appframe.common.saveFailed, null)
  })
}

const _renderLatitudeSummary = () => {
  return (
      <DetailInfo
          dataFormId="configuration-ConfLatitudeSummary"
          formReady={formReady}
      />
  )
}

defineExpose({
  saveSummary
})
</script>
<style lang="less">

</style>
