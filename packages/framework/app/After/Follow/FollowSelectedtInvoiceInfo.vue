<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';

const props = defineProps({
  contractId: String,
  contractApplyId: String,
  followId: String,
  readOnly: Boolean
})
const _this = getCurrentInstance().proxy;

const formReady = (voinfo) => {
  _this.voinfo = voinfo
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo
}

const refreshSelectedtInvoiceInfo = () => {
  _this.voinfo.refresh();
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="follow-FollowSelectedtInvoiceInfo"
        dataReady={dataReady}
        formReady={formReady}
        contextPath="after"
        readOnly={props.readOnly}
        params={{
          contractId: props.contractId,
          contractApplyId: props.contractApplyId,
          followId: props.followId
        }}
    />
  </div>;
}
defineExpose(({
  refreshSelectedtInvoiceInfo,
}))
</script>
<style lang='less'>

</style>
