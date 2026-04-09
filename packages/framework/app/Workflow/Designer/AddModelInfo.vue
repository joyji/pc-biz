
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy

const props = defineProps({
  modelId: String
})


const formReady = (voInfo) => {
  _this.voInfo = voInfo
}
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if(props.modelId!==undefined&&props.modelId!==null&&props.modelId!==""){
    _this.voInfo.setReadingMode('name', true);
    _this.voInfo.setReadingMode('key', true);
  }
}

const saveInfo = (cb) => {
  _this.$rest.post('/workflow/design/model/addModel', _this.voInfo.getData()).then(() => {
       cb&&cb(null,"");
			}).catch((error) => {
			cb&&cb("保存失败",error.message);
			})
}

const render = () => {
  return (
      <DetailInfo
          dataFormId="workflow-AddModelInfo"
          params={{
            modelId: props.modelId,
          }}
          formReady={formReady}
          dataReady={dataReady}
      />
  )
}

defineExpose({
  saveInfo
})
</script>
<style lang="">

</style>
