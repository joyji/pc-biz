<!--
 * @Author: xhan4
 * @Date: 2022-05-19 11:26:28
 * @LastEditTime: 2022-05-19 11:46:05
 * @LastEditors: xhan4
 * @Description: MenuInfo
-->
<template>
  <component :is='_renderMenuInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  id: String,
  refresh: Function
})

_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if (_this.roId) {
    _this.voInfo.setItemVisible('id', true)
  }
  _this.voInfo.setValue('id', _this.roId)
}

const menuInfoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderMenuInfo = () => {
  return (
      <DetailInfo
          dataFormId="system-MenuInfo"
          dataReady={dataReady}
          params={{id: _this.roId}}
          contextPath="config"
      />
  )
}
defineExpose({
  menuInfoSave
})
</script>
<style lang='less'>

</style>
