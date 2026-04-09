<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";

const _this = getCurrentInstance().proxy;

const props = defineProps(['param']);

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const getData = () => {
  return _this.voInfo.getData()
}

const _render = () => {
  return (
    <DetailInfo
      dataFormId="latecollectionletter-restore"
      dataReady={dataReady}
      contextPath="after"
      params={{ capitalScheduleId: props.param.capitalScheduleId }}
    />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getData
})
</script>