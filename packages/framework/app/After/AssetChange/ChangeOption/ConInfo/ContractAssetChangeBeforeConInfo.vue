<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const props = defineProps(['newContractApplyId']);

const _this = getCurrentInstance().proxy;

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="assetchange-ContractAssetChangeBeforeConInfo"
      formReady={formReady}
      saveMessageEnable={false}
      contextPath="after"
      params={{contractApplyId: props.contractApplyId}}
    />
  )
}

</script>
