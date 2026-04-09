<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from '@amix/components';

const props = defineProps({
  contractId: String
})
const _this = getCurrentInstance().proxy;

const formReady = (volist) => {
  _this.volist = volist;
}

const render = () => {
  return <DataTable
      dataFormId="follow-FollowMattersHistoryList"
      formReady={formReady}
      contextPath="after"
      params={{contractId: props.contractId}}
  />;
}
</script>
<style lang='less'>

</style>
