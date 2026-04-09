<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractApplyId', 'contractStage', 'contractId']);

let _this  = getCurrentInstance().proxy;


const _render = () => {
  return (
    <Fieldset legend="历史记录">
      <DataTable
        dataFormId="follow-FollowMattersHistoryList"
        contextPath="after"
        simpleTable={true}
        params={{ contractId: props.contractId, contractApplyId: props.contractApplyId,contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}
</script>
