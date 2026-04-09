<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import Calculatelnfo from './Calculatelnfo';

const props = defineProps(['contractApplyId', 'contractStage','contractId', 'baselnfoRef']);

let _this  = getCurrentInstance().proxy;

const calculatelnfoRef = ref();

const _render = () => {
  return (
    <Fieldset legend="商务条件">
      <Calculatelnfo ref={calculatelnfoRef} baselnfoRef={props.baselnfoRef} contractId={props.contractId} contractApplyId={props.contractApplyId} contractStage={props.contractStage} />
    </Fieldset>
  )
}

defineExpose({
  calculatelnfoRef
})
</script>
