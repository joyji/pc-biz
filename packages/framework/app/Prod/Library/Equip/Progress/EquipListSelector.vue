<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { DataTable } from "@amix/components";
import env from "@/../app/Prod/env";

let _this  = getCurrentInstance().proxy;
const props = defineProps(["managerId"]);

onMounted(() => {});
const formReady = (voList) => {
  _this.voList = voList;

};
const dataReady = (voList) => {
  _this.voList = voList;
};
const getSelectedRows = () => {
  return _this.voList.getSelectedRows();
};
const render = () => {
  return (
    <DataTable
      dataFormId="equip-StorageEquipSelector"
      pageSize={15}
      formReady={formReady}
      params={{
        managerId: props.managerId
      }}
      dataReady={dataReady}
      selectionType="multiple"
      contextPath={'Prod'}
    />
  );
};
defineExpose({ getSelectedRows });
</script>

<style lang="less"></style>
