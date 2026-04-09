<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import LessorBaseInfo from './LessorBaseInfo';
import LessseBaseInfo from './LessseBaseInfo';
import SupplierBaseInfo from './SupplierBaseInfo';

const props = defineProps(['contractApplyId', 'contractStage']);

let _this  = getCurrentInstance().proxy;

const formReady = (voList) => {
  _this.voList = voList;
}

const _render = () => {
  return (
    <Fieldset legend="合同各方">
      <LessorBaseInfo contractApplyId={props.contractApplyId} contractStage={props.contractStage} />
      <LessseBaseInfo contractApplyId={props.contractApplyId} contractStage={props.contractStage} />
      <SupplierBaseInfo contractApplyId={props.contractApplyId} contractStage={props.contractStage} />
    </Fieldset>
  )
}
</script>
