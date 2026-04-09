<template>
  <component :is='_renderProfitInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


const props = defineProps(["param","reading",'compareL','compareR','showDiff','compareId'])
let _this  = getCurrentInstance().proxy
_this.projManageId  = props.param.projManageId 
_this.relationType  = props.param.relationType 
_this.relationId  = props.param.relationId 
const state = reactive({
    readOnly:props.reading
})

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  //riskExposure
  riskExposureOnchange();
}
const riskExposureOnchange=()=>{
  let riskExposure = _this.voInfo.getValue('riskExposure');
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemOnChange('riskExposure',riskExposureOnchange);
}

const saveProfitInfo = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}
const refresh = () => {
  _this.voInfo.refresh();
}

const _renderProfitInfo = () => {
  return (
      <DetailInfo
          dataFormId="credit-CopyProfitInfo"
          dataReady={dataReady}
          formReady={formReady}
          params={{
            relationType:props.param.relationType,
            relationId:props.param.relationId}}
          reading={state.readOnly}
          compareL={props.compareL}
          compareR={props.compareR}
          compareId={props.compareId}
          showDiff={props.showDiff}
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
