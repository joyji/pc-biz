<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import ContractFileInfo from './ContractFileInfo';
import ContractSingleFileInfo from './ContractSingleFileInfo';

const props = defineProps(['param', 'contractApplyId', 'contractStage', 'contractId','custName']);

const _this  = getCurrentInstance().proxy;

const formReady = (voList) => {
  _this.voList = voList;
}

const _render = () => {
  return (
    <div class="business-info">
      <ContractFileInfo param={props.param} contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} custName={props.custName} />
      <ContractSingleFileInfo param={props.param} contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} custName={props.custName} />
    </div>
  )
}
</script>
