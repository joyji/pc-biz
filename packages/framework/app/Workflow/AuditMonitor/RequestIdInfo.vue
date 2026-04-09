<!--
 * @Author: rhuang
 * @Date: 2022-05-07 14:28:18
 * @LastEditTime: 2023-12-08 10:17:23
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({
  param: Object,
})

const formReady = (formList) => {
  _this.formList = formList

  formList.setColumnTemplate('operation', (text, record, i) => {
    return (<EmebedButtonGroup style={{margin: 0}}>
      <a type={'primary'} onClick={() => openAuditInfo(record)}>{langData.base.appframe.system.detail}</a>
    </EmebedButtonGroup>)
  })
}
const clickActionType = (record) => {
  _this.$flexTabs.open(langData.base.appframe.system.checkDetail, 'System/Workflow/AuditMonitor/ActionTypeInfo', {auditActionType: record.dataAuditId})
}

const openAuditInfo = (record) => {
  _this.$flexTabs.open(langData.base.appframe.system.detail, 'System/Workflow/AuditMonitor/AuditMonitorInfo', {
    auditActionType: record.dataAuditId,
    auditId: record.dataAuditId
  })
}

const render = () => {
  return (
      <DataTable
          dataFormId="workflow-AuditMonitorRequestIdList"
          params={{requestId: props.param.auditRequestId}}
          formReady={formReady}/>

  )
}
</script>
<style lang="">

</style>
