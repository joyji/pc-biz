<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractApplyId', 'contractStage', 'contractId']);

let _this  = getCurrentInstance().proxy;

const formReady = (voList) => {
  _this.voList = voList;
}

const _render = () => {
  return (
    <Fieldset legend="租金计划">
      <DataTable
        dataFormId="contractledger-FundRentPlan"
        formReady={formReady}
        contextPath="after"
        pageSize={0}
        scroll={{x:1100,y:470}}
        params={{ contractId: props.contractId, contractApplyId: props.contractApplyId,contractStage: props.contractStage }}
        enableSubTotal
      />
    </Fieldset>
  )
}
</script>
