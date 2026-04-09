<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractApplyId', 'contractStage','contractId']);

let _this  = getCurrentInstance().proxy;

const formReady = (voList) => {
  _this.voList = voList;
}

const _render = () => {
  return (
    <DetailInfo
      dataFormId="contractledger-AcceptanceInfo"
      formReady={formReady}
      contextPath="after"
      params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage, contractId: props.contractId }}
    />
  )
}
</script>
