<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractApplyId', 'contractStage', 'contractId']);

let _this  = getCurrentInstance().proxy;


const _render = () => {
  return (
    <Fieldset legend="租金代付人信息">
      <DataTable
        dataFormId="contractledger-PayAgentList"
        contextPath="after"
        simpleTable={true}
        params={{ contractId: props.contractId, contractApplyId: props.contractApplyId,contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}
</script>
