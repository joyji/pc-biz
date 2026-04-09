<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractApplyId', 'contractStage', 'contractId']);

let _this  = getCurrentInstance().proxy;



const _render = () => {
  return (
    <Fieldset legend="现金流">
      <DataTable
        dataFormId="contractledger-CashFlowList"
        simpleTable={true}
        contextPath="after"
        pageSize={0}
        scroll={{x:1100,y:470}}
        params={{ contractId: props.contractId, contractApplyId: props.contractApplyId,contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}
</script>
