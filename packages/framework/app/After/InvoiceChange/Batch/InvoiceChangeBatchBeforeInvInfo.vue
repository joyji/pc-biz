<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const _this = getCurrentInstance().proxy;
const props = defineProps(["params"]);


const formReady =(voInfo) => {
  _this.voInfo = voInfo;
}
onMounted(()=>{
  console.log(props)
})

const getInfoData = () => {
  return _this.voInfo.getData()
}


const render = () => {
  return (
    <DetailInfo
      dataFormId="invoicechange-InvoiceChangeBatch_InvoiceInfo_brfore"
      formReady={formReady}
      contextPath="after"
      params={{ recordId: props.params.recordId}}
    />
  )
}


defineExpose({
  getInfoData
})
</script>