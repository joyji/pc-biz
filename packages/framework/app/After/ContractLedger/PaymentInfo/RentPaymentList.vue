<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractApplyId', 'contractStage', 'contractId']);
console.log('www-ee', props)

let _this  = getCurrentInstance().proxy;

const formReady = (voList) => {
  _this.voList = voList;
}

const _render = () => {
  return (
    <Fieldset legend="租金计划收款明细">
      <DataTable
        dataFormId="contractledger-FundRentRecieved"
        formReady={formReady}
        contextPath="after"
        pageSize={0}
        scroll={{x:2000,y:700}}
        enableTotal
        params={{ contractId: props.contractId, contractApplyId: props.contractApplyId,contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}
</script>
