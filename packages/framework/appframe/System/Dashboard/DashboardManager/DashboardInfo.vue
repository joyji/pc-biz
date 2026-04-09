<!--
 * @Author: xhan4
 * @Date: 2022-05-20 14:24:59
 * @LastEditTime: 2022-05-20 14:33:32
 * @LastEditors: xhan4
 * @Description: DashboardInfo
-->
<template>
  <component :is="_renderDashboardInfo"/>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy

const props = defineProps({
  param: Object,
  id: String,
  refresh: Function
})

_this.roId = props.param ? props.param.id : props.id

const formReady = (voInfo) => {
  _this.voInfo = voInfo
}

const infoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderDashboardInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="system-DashboardInfo"
            formReady={formReady}
            params={{id: _this.roId}}
        />
      </div>

  )
}
defineExpose({
  infoSave
})
</script>
<style lang="less">

</style>
