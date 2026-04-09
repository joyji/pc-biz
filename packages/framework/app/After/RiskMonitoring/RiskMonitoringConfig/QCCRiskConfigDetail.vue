<template>
  <component :is='_renderQCCRiskConfigDetail'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components"
import { nextTick, reactive } from "vue";

const _this = getCurrentInstance().proxy
const props = defineProps({
  id: String,

})
const state = reactive({
  qCCRiskTypeSubCode: []
})

_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('id', _this.roId)
  state.qCCRiskTypeSubCode = _this.voInfo.getDictItems('RiskTypeSub');

}
const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setItemOnChange('RiskType', riskTypeChangeEvent);
}


const riskTypeChangeEvent = (value) => {
  const qCCRiskTypeSubFilterByRiskType = state.qCCRiskTypeSubCode.filter(item => item.value === value);
  _this.voInfo.setItemDict('RiskTypeSub', qCCRiskTypeSubFilterByRiskType);
  _this.voInfo.setValue('RiskTypeSub', null);
}


const saveQCCRiskConfigDetail = (cb) => {
  _this.voInfo.setValue('dataSource', 'qcc')
  nextTick(() => {
    _this.voInfo.saveData((err, values) => {
      cb(err, values)
    })
  })

}

const _renderQCCRiskConfigDetail = () => {
  return (
    <DetailInfo
      dataFormId="riskmonitoring-QCCConfigEdit"
      dataReady={dataReady}
      formReady={formReady}
      contextPath="after"
      params={{ datasource: 'qcc', group_id: props.id }}
    />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveQCCRiskConfigDetail

})
</script>
