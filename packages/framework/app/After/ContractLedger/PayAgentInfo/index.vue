<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import PayAgentList from './PayAgentList.vue';

const props = defineProps(['contractApplyId', 'contractStage', 'contractId']);

let _this  = getCurrentInstance().proxy;



const _render = () => {
  return (
    <div class="pay-agent-info">
      <PayAgentList contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} />
    </div>
  )
}
</script>
