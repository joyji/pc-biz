<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractApplyId', 'contractStage']);

let _this  = getCurrentInstance().proxy;



const _render = () => {
  return (
    <Fieldset legend="投放信息">
      <DataTable
        dataFormId="contractledger-PaymentInfo"
        contextPath="after"
        simpleTable={true}
        params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}
</script>
