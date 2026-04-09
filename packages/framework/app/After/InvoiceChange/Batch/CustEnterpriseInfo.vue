<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const _this = getCurrentInstance().proxy;
const props = defineProps(["legalName"]);
const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
}
alert()

const render = () => {
  return (
    <DetailInfo
      dataFormId="invoicechange-custEnterpriseInfo"
      formReady={formReady}
      contextPath="after"
      params={{ legalName: props.legalName }}
    />
  )
}
</script>