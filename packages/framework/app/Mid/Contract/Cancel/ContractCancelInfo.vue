<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractBaseInfo from "../Issue/Business/ContractBaseInfo.vue";
import ContractCancelBaseInfo from "./ContractCancelBaseInfo.vue";
import OriginalSalesContractInfo from "../Issue/Business/OriginalSalesContractInfo.vue";
import LessorBaseInfo from "../Issue/Business/LessorBaseInfo.vue";
import LeaseeBaseInfo from "../Issue/Business/LeaseeBaseInfo.vue";
import SupplierBaseInfo from "../Issue/Business/SupplierBaseInfo.vue";
import ContractBillingSettingInfo from "../Issue/Business/ContractBillingSettingInfo.vue";
import ContractBillingSettingList from "../Issue/Business/ContractBillingSettingList.vue";
import ContractFollowInfo from "./ContractFollowInfo.vue";
import ContractAcceptanceList from "../../../After/Follow/ContractAcceptanceList.vue";
import ContractOtherInfo from "../Issue/Business/ContractOtherInfo.vue";

import {reactive} from "vue";

let _this  = getCurrentInstance().proxy

const props = defineProps(['param'])
const state = reactive({
  show: false,
  loading: true
})

const contractBaseInfoRef = ref('')
const contractCancelBaseInfoRef = ref('')
const originalSalesContractInfoRef = ref('')
const lessorBaseInfoRef = ref('')
const leaseeBaseInfoRef = ref('')
const invoiceInfoRef = ref('')
const invoiceListRef = ref('')
const contractFollowInfoRef = ref('')

onMounted(() => {
  _this.$rest.get('/contractIssue/showSupplierBaseInfo', {contractApplyId: props.param.contractApplyId},undefined,"mid").then(result => {
    state.loading = false;
    state.show = result.data;
  })
})

const saveAll = () => {
  return new Promise((resolve, reject) => {
    Promise.all([
      contractCancelBaseInfoRef.value.saveContractBaseInfo()
    ]).then(res => {
      resolve()
    }).catch(e => {
      reject(e)
    })
  })
}

const commitAll = () => {
  return new Promise((resolve, reject) => {
    Promise.all([
      contractCancelBaseInfoRef.value.commitContractBaseInfo()
    ]).then(res => {
      resolve()
    }).catch(e => {
      reject(e)
    })
  })
}

const setInvoiceList = (invoiceList) => {
  invoiceListRef.value.setInvoiceList(invoiceList)
}

const render = () => {
  if (state.loading) {
    return null;
  }
  return (<div>
        <Fieldset legend="撤销信息" showArrow={false}>
          <ContractCancelBaseInfo contractApplyId={props.param.contractApplyId} readOnly={props.param.record.taskDefKey === 'ContractCancelFlow_02' || props.param.readOnly} ref={contractCancelBaseInfoRef}/>
        </Fieldset>
        <Fieldset legend="基本信息" showArrow={false} >
          <ContractBaseInfo contractApplyId={props.param.contractApplyId} ref={contractBaseInfoRef} readOnly={true}/>
        </Fieldset>
        <Fieldset legend="原始购销合同信息" showArrow={false}>
          <OriginalSalesContractInfo contractApplyId={props.param.contractApplyId} ref={originalSalesContractInfoRef} readOnly={true}/>
        </Fieldset>
        <Fieldset legend="合同各方" showArrow={false}>
          <Fieldset legend="出租方基本信息(甲方)" showArrow={false}>
            <LessorBaseInfo contractApplyId={props.param.contractApplyId} ref={lessorBaseInfoRef} readOnly={true}/>
          </Fieldset>
          <Fieldset legend="承租方基本信息(乙方)" showArrow={false}>
            <LeaseeBaseInfo contractApplyId={props.param.contractApplyId} ref={leaseeBaseInfoRef} readOnly={true}/>
          </Fieldset>
          {state.show ? <Fieldset legend="供应商信息" showArrow={false}>
            <SupplierBaseInfo contractApplyId={props.param.contractApplyId} readOnly={true}/>
          </Fieldset> : ''}
        </Fieldset>
        <Fieldset legend="开票信息" showArrow={true}>
          <ContractBillingSettingInfo contractApplyId={props.param.contractApplyId} ref={invoiceInfoRef}
                                      setInvoiceList={setInvoiceList} readOnly={true} />
          <ContractBillingSettingList contractApplyId={props.param.contractApplyId} readOnly={true} ref={invoiceListRef}/>
        </Fieldset>
        <Fieldset legend="跟踪信息" showArrow={true}>
          <ContractFollowInfo contractApplyId={props.param.contractApplyId} contractId={props.param.contractId} ref={contractFollowInfoRef} readOnly={true}/>
        </Fieldset>
        <Fieldset legend="验收信息" showArrow={true}>
          <ContractAcceptanceList contractApplyId={props.param.contractApplyId} contractId={props.param.contractId} showSupply={state.show} readOnly={true}/>
        </Fieldset>
        <Fieldset legend="其他信息" showArrow={true}>
          <ContractOtherInfo contractApplyId={props.param.contractApplyId} readOnly={true}/>
        </Fieldset>
      </div>
  );
}
defineExpose({
  saveAll,
  commitAll
})
</script>

<style lang="less">

</style>
