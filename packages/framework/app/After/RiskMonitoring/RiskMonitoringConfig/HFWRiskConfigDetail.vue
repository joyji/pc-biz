<template>
  <component :is='_renderHFWRiskConfigDetail'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components"

const _this = getCurrentInstance().proxy
const props = defineProps({
  id: String,
  refresh: Function
})

_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('id', _this.roId)

  _this.voInfo.addValidate('checkAmtSupper', (value, object) => {
    return new Promise((resolve, reject) => {

      if (value !== undefined && _this.voInfo.getValue('AmtLower') !== undefined && value < _this.voInfo.getValue('AmtLower')) {
        resolve({
          passed: false,
          message: '配置金额上限（不含）应大于配置金额下限（含）'
        })
      } else {
        resolve({
          passed: true,
        })
      }
    })
  })
  _this.voInfo.setItemOnChange('AmtLower', value => {
    _this.voInfo.validateItem('AmtSupper')
  })
}

const saveHFWRiskConfigDetail = (cb) => {
  _this.voInfo.setValue('dataSource', 'hfw')
  nextTick(() => {
    _this.voInfo.saveData((err, values) => {
      cb(err, values)
    })
  })
}

const _renderHFWRiskConfigDetail = () => {
  return (
    <DetailInfo
      dataFormId="riskmonitoring-HFWConfigEdit"
      dataReady={dataReady}
      contextPath="after"
      params={{ datasource: 'hfw', group_id: props.id }}
    />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveHFWRiskConfigDetail
})
</script>
