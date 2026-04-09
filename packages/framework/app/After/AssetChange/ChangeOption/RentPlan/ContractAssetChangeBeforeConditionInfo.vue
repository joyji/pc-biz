<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const props = defineProps(['contractApplyId', 'afterConditionInfoRef']);

const _this = getCurrentInstance().proxy;

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
}

const dataReady = () => {
  props?.afterConditionInfoRef?.value?.whetherEqualPeriodReady();
  props?.afterConditionInfoRef?.value?.standardCalculate2();
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="assetchange-ContractAssetChangeBeforeConditionInfo"
      formReady={formReady}
      dataReady={dataReady}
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
