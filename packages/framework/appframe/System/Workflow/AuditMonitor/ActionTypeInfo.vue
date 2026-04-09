<!--
 * @Author: rhuang
 * @Date: 2022-05-07 14:28:03
 * @LastEditTime: 2023-12-08 10:37:49
 * @LastEditors: swei1 swei1@amarsoft.com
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
  return (
      <DataTable
          dataFormId="workflow-AuditMonitorActionTypeList"
          params={{dataAuditId: props.param.auditActionType}}
          showPagination={false}
      />
  )
}
</script>
<style lang="">

</style>
