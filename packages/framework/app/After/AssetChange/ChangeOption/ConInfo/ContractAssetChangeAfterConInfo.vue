<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const props = defineProps(['newContractApplyId', 'readOnly']);

const _this = getCurrentInstance().proxy;

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="assetchange-ContractAssetChangeAfterConInfo"
      formReady={formReady}
      saveMessageEnable={false}
      reading={props.readOnly}
      contextPath="after"
      params={{newContractApplyId: props.newContractApplyId}}
    />
  )
}

defineExpose({
  _this
})

</script>
