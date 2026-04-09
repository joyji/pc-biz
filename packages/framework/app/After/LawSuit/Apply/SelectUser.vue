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
      dataFormId="lawsuitapply-userList"
      formReady={formReady}
      dataReady={dataReady}
      selectionType="multiple"
      contextPath="config"
      params={{}}
    />
  )
}

defineExpose({
  // 暴露方法供父组件调用
  getSelected
})
</script>
