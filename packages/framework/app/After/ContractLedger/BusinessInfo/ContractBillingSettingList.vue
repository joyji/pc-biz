<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractApplyId', 'contractStage']);

let _this  = getCurrentInstance().proxy;



const _render = () => {
  return (
    <DataTable
      dataFormId="contractledger-ContractBillingSettingList"
      simpleTable={true}
      contextPath="after"
      params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
    />
  )
}
</script>
