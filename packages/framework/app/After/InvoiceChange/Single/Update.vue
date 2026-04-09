<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";


let _this  = getCurrentInstance().proxy;

const props = defineProps({
  contractNo: String,
  row: Object
});

_this.roId = props.id;

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setData({ ...props.row });
}
const formReady = async (voInfo) => {
  _this.voInfo = voInfo
}
const getData = () => {
  return _this.voInfo.getData()
}
const _render = () => {
  return (
    <DetailInfo
      dataFormId="invoicechange-InvoiceInfoInvoiceSingle_update"
      dataReady={dataReady}
      formReady={formReady}
      contextPath="after"
      params={{ contractNo: props.contractNo }}
    />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getData
})
</script>
