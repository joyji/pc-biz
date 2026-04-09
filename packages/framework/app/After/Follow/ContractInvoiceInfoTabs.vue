<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractInvoiceInfo from "./ContractInvoiceInfo.vue";
import ContractInvoiceDetailList from "./ContractInvoiceDetailList.vue";
import {onMounted} from 'vue';

let _this  = getCurrentInstance().proxy

const props = defineProps({
  contractId: String,
  contractApplyId: String,
  invoiceList: Object,
  followId: String,
  readOnly: Boolean,
  equipInvoiceListRefersh:Function
})
const state = reactive({
  invoiceId:props.invoiceId,
  followId:props.followId,
  tabOptions:[]
})

onMounted(() => {
  props.invoiceList.forEach(invoice => {
    state.tabOptions.push(
        {
      tab: invoice.invoiceNo,
      key: invoice.invoiceId,
      content: (
          <Fieldset  showArrow={false}>
            <ContractInvoiceInfo
                invoiceId={invoice.invoiceId}
                contractId={props.contractId}
                readOnly={props.readOnly}
                contractApplyId={props.contractApplyId}
                followId={props.followId}
            />
            <ContractInvoiceDetailList
                invoiceId={invoice.invoiceId}
                contractId={props.contractId}
                readOnly={props.readOnly}
                contractApplyId={props.contractApplyId}
                followId={props.followId}
                equipInvoiceListRefersh = {props.equipInvoiceListRefersh}
            />
          </Fieldset>
      ),
    })
  })
})

const render = () => {
  return (
    <div class="pnl-ContractInvoiceInfoTabs">
      <Tabs options={state.tabOptions}></Tabs>
    </div>
  );
}
</script>

<style lang="less">
.pnl-ContractInvoiceInfoTabs{
  #ro-tabs .ant-tabs-tab:not(:first-child):before{
    left: 0px !important;
  }
}
</style>
