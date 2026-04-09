<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'newContractApplyId']);

const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
}

const tableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  return (
    <DataTable
      dataFormId="terminate-ContractTerminateCashDetailList"
      params={{ newContractApplyId: props.newContractApplyId }}
      formReady={formReady}
      enableSubTotal
      contextPath="after"
      style={{ maxHeight: '290px', overflowY: 'auto' }}
      pageSize={0}
      scroll={{y:240}}
    />
  )
}

defineExpose({
  tableRefresh,
})
</script>
