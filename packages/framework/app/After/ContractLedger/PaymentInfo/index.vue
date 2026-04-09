<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import FundPaymentList from './FundPaymentList.vue';
import RentPaymentList from './RentPaymentList.vue';

const props = defineProps(['contractApplyId', 'contractStage', 'contractId']);

let _this  = getCurrentInstance().proxy;

const formReady = (voList) => {
  _this.voList = voList;
}

const _render = () => {
  return (
    <div class="payment-info">
      <FundPaymentList contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} />
      <RentPaymentList contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} />
    </div>
  )
}
</script>
