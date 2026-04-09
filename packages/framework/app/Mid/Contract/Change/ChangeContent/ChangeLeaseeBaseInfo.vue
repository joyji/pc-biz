<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, DataTablePicker, Button, openModal,} from '@amix/components';


let _this  = getCurrentInstance().proxy
const props = defineProps(['contractApplyId','readOnly','compareL','compareR','compareId','showDiff'])

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo
}

const refresh = () =>{
  return _this.voInfo.refresh()
}
const getVoInfo = () => {
  return _this.voInfo;
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contractissue-LeaseeBaseInfo"
        dataReady={dataReady}
        formReady={formReady}
        params={{contractApplyId: props.contractApplyId}}
        saveMessageEnable={false}
        reading={props.readOnly}
        contextPath="mid"
        compareL={props.compareL}
        compareR={props.compareR}
        compareId={props.compareId}
        showDiff={props.showDiff}
    />
  </div>;
}
defineExpose({
  // 暴露方法供父组件调用
  refresh,
  getVoInfo,
})
</script>
<style lang='less'>

</style>
