<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

let _this = getCurrentInstance().proxy

const props = defineProps([])

const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
}

const dataReady = (voList) => {
  _this.voList = voList
};

const tableRefresh = () => {
  _this.voList.refresh()
}


const getSelectedRows = () => {
  return _this.voList.getAllSelectedRows()
}

const _render = () => {
  return (
      <DataTable dataFormId="businessreport-HistImportList"
                 formReady={formReady}
                 dataReady={dataReady}
                 contextPath="after"
                 selectionType='single'
                 pageSize={15}
                 autoScroll={true}
      />
  )
}

defineExpose({
  getSelectedRows
})

</script>
<style lang='less'></style>