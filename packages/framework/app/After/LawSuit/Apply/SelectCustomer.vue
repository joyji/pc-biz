<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

const _this  = getCurrentInstance().proxy;

const props = defineProps({})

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
      dataFormId="cust-lawsuit_case_cust_enterprise_list"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="cust"
      selectionType="single"
      params={{}}
    />
  )
}

defineExpose({
  // 暴露方法供父组件调用
  getSelected
})
</script>
