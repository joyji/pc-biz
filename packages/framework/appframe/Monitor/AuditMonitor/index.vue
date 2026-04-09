<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { NumberRangeInput } from '@amix/components';

let _this  = getCurrentInstance().proxy

const props = defineProps({
  param: Object
})

const getPropsHistoryObj = () => {
  return {
    history: props.param.history || null
  }
}

const formReady = (formList) => {
  _this.formList = formList
  const buttonArr = [
    {
      name: langData.base.appframe.system.export,
      type: 'primary',
      icon: 'Icon-Btn-Download-4',
      onClick: () => formList.exportExcel(true),
    },
  ]
  if (!getPropsHistoryObj().history) {
    buttonArr.push({
      name: langData.base.appframe.audit.dataAuditHistory,
      onClick: () => openHistoryTap(),
    })
  }
  formList.addButton(buttonArr)
  // 让请求标识列变成可打开的文字链接
  formList.setColumnTemplate('requestId', (text, record, i) => {
    return (
        <a onClick={() => clickRequestId(text, record, i)}>{text}</a>
    )
  })

  // 让会话标识列变成可打开的文字链接
  formList.setColumnTemplate('sessionId', (text, record, i) => {
    return (
        <a onClick={() => clickSessionId(text, record, i)}>{text}</a>
    )
  })

  formList.setColumnTemplate('operation', (text, record, i) => {
    return (
        <EmebedButtonGroup style={{margin: 0}}>
          <a
              type={'primary'}
              onClick={() => openAuditInfo(record)}
          >
            {langData.base.appframe.system.detail}
          </a>
        </EmebedButtonGroup>
    )
  })
}

const dataReady = (dataList) => {
}

const exportExcel = () => {
  _this.formList.exportExcel(true)
}

const clickRequestId = (text, record, i) => {
  _this.$flexTabs.open(
      `${record.requestId}${langData.base.appframe.system.detailOf}`,
      'Monitor/AuditMonitor/RequestIdInfo',
      {
        auditRequestId: record.requestId,
        ...getPropsHistoryObj(props),
      }
  )
}

const clickSessionId = (text, record, i) => {
  _this.$flexTabs.open(
      `${record.sessionId}${langData.base.appframe.system.detailOf}`,
      'Monitor/AuditMonitor/SessionIdInfo',
      {
        auditSessionId: record.sessionId,
        ...getPropsHistoryObj(props),
      }
  )
}

const openAuditInfo = (record) => {
  _this.$flexTabs.open(
      langData.base.appframe.system.detail,
      'Monitor/AuditMonitor/AuditMonitorInfo',
      {
        auditActionType: record.dataAuditId,
        auditId: record.dataAuditId,
        sessionId: record.sessionId,
        ...getPropsHistoryObj(props),
      }
  )
}

const openHistoryTap = () => {
  _this.$flexTabs.open(
      langData.base.appframe.audit.dataAuditHistory,
      'Monitor/AuditMonitor',
      {
        history: true,
        preId: props?.param?.__id,
      }
  )
}

const render = () => {
  let dataFormId = 'monitor-AuditMonitorList'
  if (props?.param?.history) {
    dataFormId = 'monitor-AuditMonitorHisList'
  }
  return (
      <div>
        <NumberRangeInput/>
        <DataTable
            dataFormId={dataFormId}
            formReady={formReady}
            dataReady={dataReady}
        />
      </div>
  )
}
</script>

<style lang="less">
</style>
