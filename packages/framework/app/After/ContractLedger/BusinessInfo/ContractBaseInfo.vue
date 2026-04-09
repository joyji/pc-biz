<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

const props = defineProps(['contractApplyId', 'contractStage']);

const _this  = getCurrentInstance().proxy;

const formReady = (voList) => {
  _this.voList = voList;
}

const _render = () => {
  return (
    <Fieldset legend="基本信息">
      <DetailInfo
        dataFormId="contractledger-ContractBaseInfo"
        formReady={formReady}
        contextPath="after"
        params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}

defineExpose({
  _this
})
</script>
