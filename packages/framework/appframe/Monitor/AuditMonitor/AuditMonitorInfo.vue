<!--
 * @Author: lhmou
 * @Date: 2024-04-12 11:43:21
 * @LastEditTime:
 * @LastEditors:
 * @Description:
-->
<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { DetailInfo } from "@amix/components"

const props = defineProps({
    param: Object
})
const render = () => {
    let dataTableDataFormId = "monitor-AuditMonitorActionTypeList";
    let detailDataFormId = "monitor-AuditMonitorInfo";
    if (props.param.history) {
        dataTableDataFormId = "monitor-AuditMonitorActionTypeHisList";
        detailDataFormId = "monitor-AuditMonitorHisInfo";
    }
    return (
        <Row>
            <Col span={12}>
                <DataTable
                    dataFormId={dataTableDataFormId}
                    params={{ dataAuditId: props.param.auditActionType }}
                    showPagination={false} />
            </Col>
            <Col span={12}>
                <DetailInfo
                    dataFormId={detailDataFormId}
                    params={{ dataAuditId: props.param.auditId }} />
            </Col>
        </Row>
    )
}
</script>
<style lang="">

  </style>