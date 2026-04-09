<!--
 * @Author: lhmou
 * @Date: 2024-04-12 11:46:15
 * @LastEditTime:
 * @LastEditors:
 * @Description:
-->
<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;
const props = defineProps({
    param: Object,
})

const formReady = (formList) => {
    _this.formList = formList

    formList.setColumnTemplate('operation', (text, record, i) => {
        return (<EmebedButtonGroup style={{ margin: 0 }}>
            <a type={'primary'} onClick={() => openAuditInfo(record)}>{langData.base.appframe.system.detail}</a>
        </EmebedButtonGroup>)
    })
}
const clickActionType = (record) => {
    _this.$flexTabs.open(langData.base.appframe.system.checkDetail, 'Monitor/AuditMonitor/ActionTypeInfo', {
        auditActionType: record.dataAuditId,
        ...{ history: props.param.history || null }
    })
}

const openAuditInfo = (record) => {
    _this.$flexTabs.open(langData.base.appframe.system.detail, 'Monitor/AuditMonitor/AuditMonitorInfo', {
        auditActionType: record.dataAuditId,
        auditId: record.dataAuditId,
        ...{ history: props.param.history || null }
    })
}

const render = () => {
    let dataFormId = "monitor-AuditMonitorRequestIdList";
    if (props.param.history) {
        dataFormId = "monitor-AuditMonitorRequestIdHisList";
    }
    return (
        <DataTable
            dataFormId={dataFormId}
            params={{ requestId: props.param.auditRequestId }}
            formReady={formReady} />

    )
}
</script>
<style lang="">

  </style>