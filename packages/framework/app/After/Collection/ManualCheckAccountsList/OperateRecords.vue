<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
const props = defineProps(["param"]);
const render = () => {
  return <DataTable dataFormId='manualcheckaccounts-ManualCheckAccountsHistoryRecordsList' contextPath="after" params={{
    bizId: props.param.capitalScheduleId
  }} />;
}
</script>
