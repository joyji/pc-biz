<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">

import {Fieldset} from "@amix/components";
const props = defineProps(['suppAccessId','suppId','shared'])
const _this = getCurrentInstance().proxy;


const formReady = (volist) => {
  _this.volist = volist;
}

const dataReady = (volist) => {
  _this.volist = volist;
  // _this.volist.totalFooter(null,["prepayCreditAmt","prepayCreditProAmt","prepayCreditAdvAmt","prepayCreditUsedAmt","prepayCreditResidueAmt","noInvoiceCreditAmt","noInvoiceCreditProAmt","noInvoiceCreditAdvAmt","noInvoiceCreditUsedAmt","noInvoiceCreditResidueAmt"])
  _this.volist.totalFooter(null,["prepayCreditProAmt","prepayCreditAdvAmt","prepayCreditUsedAmt","noInvoiceCreditProAmt","noInvoiceCreditAdvAmt","noInvoiceCreditUsedAmt"])
}


const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  return (
    <Fieldset legend="用信明细">
      <DataTable
          dataFormId="supplier-UseCreditDetailList"
          params={{suppAccessId: props.suppAccessId,suppId: props.suppId,shared:props.shared}}
          formReady={formReady}
          contextPath={'cust'}
          disableAutoScroll={true}
          dataReady={dataReady}
          canSelect={true}
      />
    </Fieldset>
  )
}

</script>
<style lang='less'>

</style>
