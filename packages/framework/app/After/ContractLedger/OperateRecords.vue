<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
const props = defineProps(["contractApplyId", "contractStage"]);
const render = () => {
  return <DataTable dataFormId='contractledger-ContractOperateRecordList' contextPath="after" params={{
    contractApplyId: props.contractApplyId,
    contractStage: props.contractStage
  }} />;
}
</script>
