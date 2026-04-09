<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param']);

const state = reactive({});

const formReady = async (voList) => {
  _this.voList = voList;
}

const render = () => {
  return (<DataTable
      dataFormId="penaltyadjust-PenaltyAdjustHistoryList"
      formReady={formReady}
      contextPath="after"
      enableSubTotal
      params = {{applyId: props.param.applyId, contractId: props.param.contractId}}
  />)
}
</script>
