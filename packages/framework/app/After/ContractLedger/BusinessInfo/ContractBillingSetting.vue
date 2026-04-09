<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import ContractBillingSettingInfo from './ContractBillingSettingInfo';
import ContractBillingSettingList from './ContractBillingSettingList';

const props = defineProps(['contractApplyId', 'contractStage']);

let _this  = getCurrentInstance().proxy;
let insThis = {}
const formReady = (voList) => {
  insThis.voList = voList;
}

const _render = () => {
  return (
    <Fieldset legend="开票信息">
      <ContractBillingSettingInfo contractApplyId={props.contractApplyId} contractStage={props.contractStage} />
      <ContractBillingSettingList contractApplyId={props.contractApplyId} contractStage={props.contractStage} />
    </Fieldset>
  )
}
</script>
