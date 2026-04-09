<template>
  <component :is='_renderRiskTracking'></component>
</template>

<script lang="jsx" setup>
const props = defineProps(['param']);

const _renderRiskTracking = () => {
  return (
      <div>
        <DataTable
            dataFormId="riskmonitoring-operationRecord"
            params={{opinionMoniId:props.param.opinionMoniId}}
            showPagination={false}
            contextPath="after"
          />
      </div>
  )
}
</script>
