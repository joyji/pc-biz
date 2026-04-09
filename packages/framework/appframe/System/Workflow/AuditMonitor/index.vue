<!--
 * @Author: rhuang
 * @Date: 2022-05-07 14:22:59
 * @LastEditTime: 2023-12-08 10:17:11
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const formReady = (formList) => {
  _this.formList = formList
  // 让请求标识列变成可打开的文字链接
  formList.setColumnTemplate('requestId', (text, record, i) => {
    return <a onClick={() => clickRequestId(text, record, i)}>{text}</a>
  })

  // 让会话标识列变成可打开的文字链接
  formList.setColumnTemplate('sessionId', (text, record, i) => {
    return <a onClick={() => clickSessionId(text, record, i)}>{text}</a>
  })

  formList.setColumnTemplate('operation', (text, record, i) => {
    return (<EmebedButtonGroup style={{margin: 0}}>
      <a type={'primary'} onClick={() => openAuditInfo(record)}>{langData.base.appframe.system.detail}</a>
    </EmebedButtonGroup>)
  })
}

const dataReady = (dataList) => {

}

// clickActionType=(record)=>{
//
//     // const selectedRow = this.formList.getSelectedRow();
//     // console.log(selectedRow);
//     const {flexTabs} = this.props;
//     _this.$flexTabs.open(`查看明细`,'System/Workflow/AuditMonitor/ActionTypeInfo',{auditActionType:record.dataAuditId});
// };

const openAuditInfo = (record) => {
  // const selectedRow = this.formList.getSelectedRow();
  _this.$flexTabs.open('langData.base.appframe.system.detail', 'System/Workflow/AuditMonitor/AuditMonitorInfo', {
    auditActionType: record.dataAuditId,
    auditId: record.dataAuditId
  })
}

const clickRequestId = (text, record, i) => {
  _this.$flexTabs.open(`${record.requestId}langData.base.appframe.system.detailOf`, 'System/Workflow/AuditMonitor/RequestIdInfo', {auditRequestId: record.requestId})
}

const clickSessionId = (text, record, i) => {
  _this.$flexTabs.open(`${record.sessionId}langData.base.appframe.system.detailOf`, 'System/Workflow/AuditMonitor/SessionIdInfo', {auditSessionId: record.sessionId})
}

const render = () => {
  return (
      <DataTable
          dataFormId="workflow-AuditMonitorList"
          formReady={formReady}
          dataReady={dataReady}
      />
  )
}
</script>
<style lang="">

</style>
