<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button,CheckBox} from '@amix/components';

const props = defineProps({
  followId: String,
  contractId: String,
  readOnly: Boolean
})
const _this = getCurrentInstance().proxy;

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="follow-FollowMattersChangeInfo"
        dataReady={dataReady}
        formReady={formReady}
        reading={props.readOnly}
        contextPath="after"
        saveMessageEnable={false}
        params={{
          followId: props.followId,
          contractId: props.contractId
        }}
    />
  </div>;
}
</script>
<style lang='less'>

</style>
