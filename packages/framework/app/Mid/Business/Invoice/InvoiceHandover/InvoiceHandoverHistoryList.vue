<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from '@amix/components';

const props = defineProps({
  invoiceHandoverId: String,
})
const _this = getCurrentInstance().proxy;

const formReady = (volist) => {
  _this.volist = volist;
}

const render = () => {
  return <DataTable
      dataFormId="invoice-InvoiceHandoverHistoryList"
      formReady={formReady}
      contextPath="mid"
      params={{invoiceHandoverId: props.invoiceHandoverId}}
  />;
}

</script>
<style lang='less'>

</style>
