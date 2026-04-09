<template>
  <!-- <component :is='_renderPayment'></component> -->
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
  _this.voInfo.setValue('id', _this.roId)
}

const savePayment = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderPayment = () => {
  return (
      <DetailInfo
          dataFormId="system-MenuInfo"
          dataReady={dataReady}
          contextPath="after"
          params={{id: _this.roId}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  savePayment
})
</script>
<style lang='less'>

</style>
