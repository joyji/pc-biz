<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components"

const _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);

onMounted(() => {
  console.log("FulfilDetail页·······")
  console.log(props.param)
})

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue("caseId", props.param.caseId);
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
      dataFormId="lawsuitcase-fulfilDetail"
      dataReady={dataReady}
      contextPath="after"
      params={{ fulfitId: props.param.fulfitId }}
    />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getData,
  save
})
</script>