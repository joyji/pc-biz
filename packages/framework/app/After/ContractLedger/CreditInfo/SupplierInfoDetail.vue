<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractApplyId', 'contractStage']);

let _this  = getCurrentInstance().proxy;
let insThis = {}
const formReady = (voList) => {
  insThis.voList = voList;
}

const _render = () => {
  return (
    <Fieldset legend="供应商信息">
      <DetailInfo
        dataFormId="contractledger-SupplierInfoDetail"
        formReady={formReady}
        contextPath="after"
        params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}
</script>
