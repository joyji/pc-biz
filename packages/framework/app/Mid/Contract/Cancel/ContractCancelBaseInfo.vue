<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,} from '@amix/components';

const props = defineProps({
  contractApplyId: String,
  readOnly: Boolean
})
const _this = getCurrentInstance().proxy;

const formReady = (voinfo) => {
  _this.voinfo = voinfo
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo
}

const saveContractBaseInfo = (cb) => {
  return _this.voinfo.saveWithoutValidate();
}

const commitContractBaseInfo = (cb) => {
  return _this.voinfo.saveData();
}



const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contractcancel-ContractCancelBaseInfo"
        dataReady={dataReady}
        contextPath="mid"
        formReady={formReady}
        reading={props.readOnly}
        params={{
          contractApplyId: props.contractApplyId
        }}
    />
  </div>;
}
defineExpose(({
  saveContractBaseInfo,
  commitContractBaseInfo
}))
</script>
<style lang='less'>

</style>
