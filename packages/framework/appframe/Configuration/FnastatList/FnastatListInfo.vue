<!--
 * @Author: xhan4
 * @Date: 2022-05-13 10:24:59
 * @LastEditTime: 2022-05-13 10:29:45
 * @LastEditors: xhan4
 * @Description: FnastatListInfo
-->
<template>
  <component :is="_renderFnastatListInfo"/>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

const props = defineProps({
  fnastatDefId: String
})
const {proxy} = getCurrentInstance()
const _this = proxy
_this.roFnastatDefId = props.fnastatDefId
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if (!_this.fnastatDefId) {
    _this.voInfo.setValueReadonly('fnastatDefId', false)
  }
}

const FnastatListInfoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values)
  })
}
defineExpose({
  FnastatListInfoSave
})

const _renderFnastatListInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="configuration-FnastatListInfo"
            dataReady={dataReady}
            params={{fnastatDefId: _this.roFnastatDefId}}
        />
      </div>
  )
}

</script>
<style lang="less">

</style>
