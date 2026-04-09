<!--
 * @Author: lhmou
 * @Date: 2024-04-12 11:41:21
 * @LastEditTime:
 * @LastEditors:
 * @Description:
-->
<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>
const props = defineProps({
    param: Object
})
const render = () => {
    let dataFormId = "monitor-AuditMonitorActionTypeList";
    if (props.param.history) {
        dataFormId = "monitor-AuditMonitorActionTypeHisList";
    }

    return (
        <DataTable
            dataFormId={dataFormId}
            params={{ dataAuditId: props.param.auditActionType }}
            showPagination={false}
        />
    )
}
</script>
<style lang="">

  </style>