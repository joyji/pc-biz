<template>
  <component :is='_render'></component>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

const props = defineProps(["param","reading"])
let _this  = getCurrentInstance().proxy
const state = reactive({
    readOnly:props.reading
})

const getData = () => {
  return _this.voInfo.getData();
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo
}

const _render = () => {
  return (
      <DetailInfo
          dataFormId="credit-PaymentCopyCount"
          dataReady={dataReady}
          formReady={formReady}
          contextPath={'pre'}
      />
  )
}
defineExpose({
  getData
})
</script>
<style lang='less'>
</style>
