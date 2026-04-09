<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps(['param']);

const state = reactive({})

const formReady = (voList) => {
  _this.voList = voList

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
          dataFormId="manualcheckaccounts-ManualCheckAccountsDetailsListHandler"
          formReady={formReady}
          dataReady={dataReady}
          contextPath="after"
          params={{planId: props.param.capitalScheduleId}}
      />
  )
}
</script>
<style lang='less'>
</style>

