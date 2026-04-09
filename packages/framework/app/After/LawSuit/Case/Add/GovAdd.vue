<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components"

const _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);

onMounted(() => {
  console.log("GovAdd页·······")
  console.log(props.param)
})

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue("caseId", props.param.caseId);
  _this.voInfo.setValue("stageId", props.param.stageId);
  _this.voInfo.setValue("stageCode", props.param.stageCode);
}

const save = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values)
  })
}

const getData = () => {
  return _this.voInfo.getData()
}

const _render = () => {
  return (
    <DetailInfo
      dataFormId="lawsuitcase-govAdd"
      dataReady={dataReady}
      contextPath="after"
      params={{ govId: props.param.govId }}
    />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getData,
  save
})
</script>
