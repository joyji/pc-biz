<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractId', 'contractStage']);

let _this  = getCurrentInstance().proxy;
let insThis = {}
const formReady = (voList) => {
  insThis.voList = voList;
}
const _render = () => {
  return (
    <Fieldset legend="风险敞口信息">
      <DetailInfo
        dataFormId="contractledger-RiskExposure"
        formReady={formReady}
        contextPath="after"
        params={{ contractId: props.contractId, contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}
</script>
