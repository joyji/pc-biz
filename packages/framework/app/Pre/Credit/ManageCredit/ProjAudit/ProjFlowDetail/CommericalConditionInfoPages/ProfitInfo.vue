<template>
  <component :is='_renderProfitInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


const props = defineProps(["param","reading"])
let _this  = getCurrentInstance().proxy
let insThis = {}
insThis.projManageId  = props.param.projManageId 
insThis.relationType  = props.param.relationType 
insThis.relationId  = props.param.relationId 
insThis.pushProjRisk  = props.param.pushProjRisk 
const state = reactive({
    readOnly:props.reading
})
onUnmounted(()=>{

})
const dataReady = (voInfo) => {
  insThis.voInfo = voInfo
  //riskExposure
  riskExposureOnchange();
}
const riskExposureOnchange=()=>{
  let riskExposure = insThis.voInfo.getValue('riskExposure');
  props.param.pushProjRisk(insThis.relationType + insThis.relationId,riskExposure);
}

const formReady = (voInfo) => {
  insThis.voInfo = voInfo
  insThis.voInfo.setItemOnChange('riskExposure',riskExposureOnchange);
}

const saveProfitInfo = (cb) => {
  insThis.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}
const refresh = () => {
  return insThis.voInfo.refresh();
}

const _renderProfitInfo = () => {
  return (
      <DetailInfo
          dataFormId="credit-ProfitInfo"
          dataReady={dataReady}
          formReady={formReady}
          params={{
            relationType:props.param.relationType,
            relationId:props.param.relationId,
            taskDefKey:props.param?.workflowTask?.taskDefKey}}
          reading={state.readOnly}
          contextPath={'pre'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveProfitInfo,
  refresh
})
</script>
<style lang='less'>

</style>
