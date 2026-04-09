<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import FundList from './FundList.vue';
import RentList from './RentList.vue';
import CashFlowList from './CashFlowList.vue';

const props = defineProps(['contractApplyId', 'contractStage', 'contractId']);

let _this  = getCurrentInstance().proxy;

const formReady = (voList) => {
  _this.voList = voList;
}

const _render = () => {
  return (
    <div class="schedule-info">
      <FundList contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} />
      <RentList contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} />
      <CashFlowList contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} />
    </div>
  )
}
</script>
