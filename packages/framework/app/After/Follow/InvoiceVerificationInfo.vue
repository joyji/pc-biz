<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractEquipInvoiceList from "./ContractEquipInvoiceList.vue";
import ContractInvoiceInfoTabs from './ContractInvoiceInfoTabs';

let _this  = getCurrentInstance().proxy
import { reactive, watch } from "vue";

const props = defineProps({
  contractId: String,
  contractApplyId: String,
  invoiceList: Object,
  followId: String,
  readOnly:Boolean
})
const state = reactive({
  invoiceId:props.invoiceId,
  followId:props.followId
})

const contractEquipInvoiceListRef = ref('')

const equipInvoiceListRefersh = () =>{
  contractEquipInvoiceListRef.value.tableRefresh();
}





const render = () => {
  return (
    <div>
      <Fieldset legend="发票信息"  showArrow={false}>
        <ContractInvoiceInfoTabs
            invoiceList={props.invoiceList}
            contractId={props.contractId}
            contractApplyId ={props.contractApplyId}
            followId={props.followId}
            readOnly={props.readOnly}
            equipInvoiceListRefersh = {equipInvoiceListRefersh}/>
      </Fieldset>
      <Fieldset legend="合同租赁物信息"  showArrow={false}>
        <ContractEquipInvoiceList ref={contractEquipInvoiceListRef} contractId={props.contractId} contractApplyId={props.contractApplyId} readOnly={props.readOnly}/>
      </Fieldset>
    </div>
  );
}
</script>

<style lang="less"> 
.ant-modal-wrap.invoiceModal{
  .ro-modal-com{
    max-height: calc(-20px + 100vh) !important;
  }
}
</style>
