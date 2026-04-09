<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {utils} from '@amix/tools'
const props = defineProps(['param', 'readOnly','id']);
const {formatDate} = utils;
let _this = getCurrentInstance().proxy
let insThis = {}
const formReady = (voList) => {
  insThis.voList = voList
};
const dataReady = (voList) => {
  insThis.voList = voList
};
const render = () => {
  return (
      <div>
        <DataTable
            dataFormId="insurance-OldInsuranceContractLogList"
            formReady={formReady}
            dataReady={dataReady}
            contextPath="after"
            params={{id: props.id}}
            autoScroll={true}
            pageSize={20}
        />
      </div>

  )
}
</script>

<style lang="less">

</style>
