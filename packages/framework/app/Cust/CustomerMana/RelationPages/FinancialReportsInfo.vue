<template>
  <component :is='_renderFinancialReportsInfo'></component>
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
  _this.voInfo.setValue("custId",props.param && props.param.custId)
  _this.voInfo.setItemOnChange('reportType', (value) => initByReportType(value));
}

const initByReportType = (value) => {
  if (value === 'QuarterlyReport' || value === 'Monthly') {
    if (value === 'QuarterlyReport') {
      _this.voInfo.setItemVisible('quarter', true);
      _this.voInfo.setItemRequired('quarter', true);
      _this.voInfo.setItemVisible('month', false);
      _this.voInfo.setItemRequired('month', false);
    } else {
      _this.voInfo.setItemVisible('quarter', false);
      _this.voInfo.setItemRequired('quarter', false);
      _this.voInfo.setItemVisible('month', true);
      _this.voInfo.setItemRequired('month', true);
    }
  }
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
const update = (cb) => {
  _this.voInfo.setValue("custId",props.param && props.param.custId)
  _this.voInfo.update((err, values) => {
    if (err) {
      _this.$Message.info(langData.base.appframe.BatchJobConsole.saveFailed + err + '!')
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderFinancialReportsInfo = () => {
  return (
      <DetailInfo
          dataFormId="cust-FinancialReportsInfo"
          dataReady={dataReady}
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
