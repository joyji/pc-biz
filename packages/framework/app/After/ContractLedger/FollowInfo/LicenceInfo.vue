<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractApplyId', 'contractStage', 'contractId']);

let _this  = getCurrentInstance().proxy;



const _render = () => {
  return (
    <Fieldset legend="许可证信息">
      <DetailInfo
        dataFormId="contractledger-LicenceInfo"
        contextPath="after"
        params={{ contractId: props.contractId, contractApplyId: props.contractApplyId,contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}
</script>
