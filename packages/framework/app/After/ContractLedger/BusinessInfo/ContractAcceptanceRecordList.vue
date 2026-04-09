<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import { DataTable } from '@amix/components';

const props = defineProps({
  acceptEquipId: String,
  contractStage: String
})
const _this = getCurrentInstance().proxy;

const formReady = (volist) => {
  _this.volist = volist;
}

const render = () => {
  return <DataTable
    dataFormId="contractledger-AcceptanceSubRecordList"
    formReady={formReady}
    contextPath="after"
    params={{ acceptEquipId: props.acceptEquipId,contractStage: props.contractStage }}
  />;
}

</script>
