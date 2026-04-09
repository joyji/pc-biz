<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const props = defineProps(['businessId', 'readOnly']);

const _this = getCurrentInstance().proxy;

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="assetchange-ContractAssetChangeOtherInfo"
      formReady={formReady}
      saveMessageEnable={false}
      reading={props.readOnly}
      contextPath="after"
      params={{businessId: props.businessId}}
    />
  )
}

defineExpose({
  _this
})

</script>
