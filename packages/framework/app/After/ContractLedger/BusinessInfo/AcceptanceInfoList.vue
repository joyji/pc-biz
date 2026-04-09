<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import AcceptanceInfo from './AcceptanceInfo';
import AcceptanceList from './AcceptanceList';

const props = defineProps(['contractApplyId', 'contractStage','contractId']);

let _this  = getCurrentInstance().proxy;
let insThis = {}
const formReady = (voList) => {
  insThis.voList = voList;
}

const _render = () => {
  return (
    <Fieldset legend="验收信息">
      <AcceptanceInfo contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId}/>
      <AcceptanceList contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId}/>
    </Fieldset>
  )
}
</script>
