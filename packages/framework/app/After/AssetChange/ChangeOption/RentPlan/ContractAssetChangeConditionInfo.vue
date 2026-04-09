<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const props = defineProps(['contractApplyId']);

const _this = getCurrentInstance().proxy;

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="assetchange-ContractAssetChangeConditionInfo"
      formReady={formReady}
      saveMessageEnable={false}
      contextPath="after"
      params={{contractApplyId: props.contractApplyId}}
    />
  )
}

defineExpose({
  _this
})

</script>
