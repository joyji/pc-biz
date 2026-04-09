<template>
  <component :is='_renderSpecialEventInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  param : Object

})

_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue("custId", props.param.custId)
}

const addSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.info(langData.base.appframe.BatchJobConsole.saveFailed + err + '!')
    } else {
      // _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderSpecialEventInfo = () => {
  return (
      <DetailInfo
          dataFormId="cust-SpecialEventInfo"
          dataReady={dataReady}
          disabledContainer={true}
          contextPath={'cust'}
          params={{id: props.param.id}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  addSave
})
</script>
<style lang='less'>

</style>
