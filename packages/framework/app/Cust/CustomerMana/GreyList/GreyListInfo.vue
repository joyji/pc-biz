<template>
  <component :is='_renderGreyList'></component>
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

const saveGreyList = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderGreyList = () => {
  return (
      <DetailInfo
          dataFormId="cust-GreyListInfo"
          dataReady={dataReady}
          contextPath={'cust'}
          params={{id: props.id}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveGreyList
})
</script>
<style lang='less'>

</style>
