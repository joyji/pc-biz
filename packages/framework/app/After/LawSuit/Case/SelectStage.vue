<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

const _this  = getCurrentInstance().proxy;

const props = defineProps({})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    []
  )
}

const dataReady = (voList) => {
};


const deletelist = () => {
  const selectedRows = _this.voList.getSelectedRows()
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _render = () => {
  return (
    <DataTable
      dataFormId="lawsuitcase-selectStage"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={{}}
      disableAutoScroll={true}
    />
  )
}
</script>
