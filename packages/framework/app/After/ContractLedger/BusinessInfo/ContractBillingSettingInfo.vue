<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractApplyId', 'contractStage']);

let _this  = getCurrentInstance().proxy;

const formReady = (voList) => {
  _this.voList = voList;
}

const _render = () => {
  return (
    <DetailInfo
      dataFormId="contractledger-ContractBillingSettingInfo"
      formReady={formReady}
      contextPath="after"
      params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
    />
  )
}
</script>
