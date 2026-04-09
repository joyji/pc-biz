<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

const _this = getCurrentInstance().proxy;

const props = defineProps(['param']);
onMounted(() => {
  console.log("操作记录·······")
  console.log(props.param)
  console.log("================>>>")
})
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
      dataFormId="latecollectionletter-opLogList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={{ capitalScheduleId: props.param.capitalScheduleId }}
    />
  )
}
</script>
