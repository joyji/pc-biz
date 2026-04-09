<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import ContractBaseInfo from './ContractBaseInfo';
import OriginalSalesContractInfo from './OriginalSalesContractInfo';
import ContractList from './ContractList';
import ContractBillingSetting from './ContractBillingSetting';
import ContractFollowInfo from './ContractFollowInfo';
import AcceptanceInfoList from './AcceptanceInfoList';
import ContractOtherInfo from './ContractOtherInfo';

const props = defineProps(['contractApplyId', 'contractStage','contractId']);

const _this  = getCurrentInstance().proxy;

const contractBaseInfoRef = ref(); // 基本信息 ref

const contractFollowInfoRef = ref(); // 跟进信息 ref

const contractOtherInfoRef = ref(); // 其他信息 ref

const _render = () => {
  return (
    <div class="business-info">
      <ContractBaseInfo ref={contractBaseInfoRef} contractApplyId={props.contractApplyId} contractStage={props.contractStage} />
      <OriginalSalesContractInfo contractApplyId={props.contractApplyId} contractStage={props.contractStage} />
      <ContractList contractApplyId={props.contractApplyId} contractStage={props.contractStage} />
      <ContractBillingSetting contractApplyId={props.contractApplyId} contractStage={props.contractStage} />
      <ContractFollowInfo ref={contractFollowInfoRef} contractOtherInfoRef={contractOtherInfoRef} contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} />
      <AcceptanceInfoList contractApplyId={props.contractApplyId} contractId={props.contractId} contractStage={props.contractStage} />
      <ContractOtherInfo ref={contractOtherInfoRef} contractFollowInfoRef={contractFollowInfoRef} contractApplyId={props.contractApplyId} contractStage={props.contractStage} />
    </div>
  )
}

defineExpose({
  contractBaseInfoRef,
  contractFollowInfoRef
})
</script>
