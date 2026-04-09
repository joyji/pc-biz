<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import { truncateString } from '@/utils/functions';
import {DataTable} from '@amix/components';

const props = defineProps({
  acceptEquipId: String,
  contractId: String
})
const _this = getCurrentInstance().proxy;

const formReady = (volist) => {
  _this.volist = volist;
  volist.setColumnTemplate('opinion', (text, record, i) => {
    let {truncatedStr,showTooltip} = truncateString(text)
    if (!showTooltip) return text;
    return (
      <Tooltip title={text}>
        {truncatedStr}
      </Tooltip>
    )
  })
}

const render = () => {
  return <DataTable
      dataFormId="follow-AcceptanceSubRecordList"
      contextPath= {'after'}
      formReady={formReady}
      params={{
        acceptEquipId: props.acceptEquipId,
        contractId: props.contractId
      }}
  />;
}

</script>
<style lang='less'>

</style>
