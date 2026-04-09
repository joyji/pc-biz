<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Detector} from "@amix/components";

import ContractData from "../Issue/ContractData.vue";
import ContractCancelDocumentList from "./Document/ContractCancelDocumentList.vue";
import ContractCancelDocumentSingleList from "./Document/ContractCancelDocumentSingleList.vue";
import ContractValidDocumentList from "./Document/ContractValidDocumentList.vue";
import { reactive } from "vue";
let _this  = getCurrentInstance().proxy

const props = defineProps({
  header: String,
  commonvalue: String,
  processor: String,
  param: Object,
  readOnly: Boolean,
  histTaskResourceMode: Boolean,
  getSubRegionComponent:Function
});
const state = reactive({
  refresh:false
})
const contractCancelDocumentListRef = ref('')
const contractCancelDocumentSingleListRef = ref('')
const contractValidDocumentListRef = ref('')
const refreshValidDocument = ()=>{
  contractValidDocumentListRef.value.refreshValidDocument()
}
const refreshCancelDocument = (value)=>{
  state.refresh = true ;
  nextTick(()=>{
    state.refresh = false
  })
  contractCancelDocumentListRef.value.refreshCancelDocument(value)
  contractCancelDocumentSingleListRef.value.refreshCancelDocumentSingle(value)
  contractValidDocumentListRef.value.refreshValidDocument()
}
const refreshContractValidDocumentList = () =>{
  contractValidDocumentListRef.value.refreshValidDocument()
}

const render = () => {
  return <div>
    <div>
      {!state.refresh&&<ContractData {...props} refreshContractValidDocumentList={refreshContractValidDocumentList}/>}
      <Fieldset legend="撤销清单"  showArrow={false}>
        <Fieldset legend="待撤销合同文件清单"  showArrow={false}>
          <ContractCancelDocumentList contractId={props.param.contractId}  readOnly={props.readOnly}taskDefKey={props.param.workflowTask.taskDefKey}  ref={contractCancelDocumentListRef} refreshValidDocument={refreshValidDocument}/>
        </Fieldset>
        <Fieldset legend="待撤销单方文件清单"  showArrow={false}>
          <ContractCancelDocumentSingleList contractId={props.param.contractId} readOnly={props.readOnly} taskDefKey={props.param.workflowTask.taskDefKey}  ref={contractCancelDocumentSingleListRef}/>
        </Fieldset>
      </Fieldset>
      <Fieldset legend="有效合同文件清单"  showArrow={false}>
        <ContractValidDocumentList contractId={props.param.contractId} contractApplyId={props.param.contractApplyId} ref={contractValidDocumentListRef}/>
      </Fieldset>
    </div>
  </div>
}
defineExpose({
  refreshCancelDocument
})
</script>

<style lang="less">

</style>
