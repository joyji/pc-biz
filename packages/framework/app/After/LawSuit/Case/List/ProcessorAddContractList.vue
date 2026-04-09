<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const _this  = getCurrentInstance().proxy;
const props = defineProps(['param']);

const state = reactive({})

const formReady = (voList) => {
  _this.voList = voList
}

const dataReady = (voList) => {
};

const getSelected = () => {
  const selectedRows = _this.voList.getSelectedRows()
  return selectedRows
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _render = () => {
  return (
    <DataTable
      dataFormId="lawsuitcase-processorAddContractList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      params={{ caseId: props.param.caseId }}
    />
  )
}

defineExpose({
  // 暴露方法供父组件调用
  getSelected
})
</script>