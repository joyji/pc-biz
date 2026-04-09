<!--
 * @Author: rhuang
 * @Date: 2022-05-07 14:28:11
 * @LastEditTime: 2023-12-07 18:54:13
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

const props = defineProps({
  param: Object
})
const render = () => {
  return (
      <Row>
        <Col span={12}>
          <DataTable
              dataFormId="workflow-AuditMonitorActionTypeList"
              params={{dataAuditId: props.param.auditActionType}}
              showPagination={false}/>
        </Col>
        <Col span={12}>
          <DetailInfo
              dataFormId="workflow-AuditMonitorInfo"
              params={{dataAuditId: props.param.auditId}}/>
        </Col>
      </Row>
  )
}
</script>
<style lang="">

</style>
