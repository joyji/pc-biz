<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import FollowMattersAcceptanceInfo from './FollowMattersAcceptanceInfo.vue';
import InvoiceInfo from './InvoiceInfo.vue';
import LicenceInfo from './LicenceInfo.vue';
import OtherInfo from './OtherInfo.vue';
import ScheduleInfo from './ScheduleInfo.vue';
import FollowHistoryList from './FollowHistoryList.vue';

const props = defineProps(['contractApplyId', 'contractStage', 'contractId']);

let _this  = getCurrentInstance().proxy;

const formReady = (voList) => {
  _this.voList = voList;
}

const _render = () => {
  return (
    <div class="follow-info">
      <FollowMattersAcceptanceInfo contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} />
      <InvoiceInfo contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} />
      <LicenceInfo contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} />
      <ScheduleInfo contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} />
      <OtherInfo contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} />
      <FollowHistoryList contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} />
    </div>
  )
}
</script>
