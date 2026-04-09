<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button,CheckBox} from '@amix/components';
import {eventBus} from "@amix/tools";

const props = defineProps({
  followId: String,
  contractId: String,
  readOnly: Boolean,
  changeFollowType:Function,
  getSubRegionComponent:Function
})
const _this = getCurrentInstance().proxy;

const formReady = (voinfo) => {
  _this.voinfo = voinfo
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo
  props.changeFollowType&&props.changeFollowType(_this.voinfo.getValue('followType'),_this.voinfo.getValue('bizType'))
}

const saveData = (cb) => {
  return _this.voinfo.saveData(null, {
    contractId: props.contractId,
  })
}
const saveWithoutValidate = (cb) => {
  return _this.voinfo.saveWithoutValidate(null, {
    contractId: props.contractId,
  });
}
const getData = (cb) => {
  return _this.voinfo.getData();
}
const render = () => {
  return <div>
    <DetailInfo
        dataFormId="follow-FollowMattersInfo"
        dataReady={dataReady}
        formReady={formReady}
        contextPath="after"
        reading={props.readOnly}
        saveMessageEnable={false}
        params={{
          followId: props.followId,
          contractId: props.contractId
        }}
    />
  </div>;
}
defineExpose(({
  saveData,
  saveWithoutValidate,
  getData
}))
</script>
<style lang='less'>

</style>
