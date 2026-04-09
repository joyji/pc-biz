<!--
 * @Author: xhan4
 * @Date: 2022-05-13 09:53:15
 * @LastEditTime: 2023-12-08 11:18:02
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: LatitudeInfo
-->
<template>
  <component :is="_renderLatitudeInfo"/>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  params: Object
})
const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.addButton([{
    name: langData.base.appframe.common.save,
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: saveLatitudeInfo
  }])
}

const saveLatitudeInfo = () => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.common.saveFailed)
    }
  })
}

const _renderLatitudeInfo = () => {
  return (
      <DetailInfo
          dataFormId="configuration-ConfLatitudeInfo"
          formReady={formReady}
          params={{latitudeId: props.params.latitudeId}}
      />
  )
}
</script>
<style lang="less">

</style>
