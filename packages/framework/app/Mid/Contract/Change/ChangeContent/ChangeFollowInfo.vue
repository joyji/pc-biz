<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button,} from '@amix/components';


let _this  = getCurrentInstance().proxy
const props = defineProps(['contractApplyId','readOnly','compareL','compareR','compareId','showDiff'])

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if(_this.voInfo.getValue('bizDirectionBig') !== '01'){
    _this.voInfo.setItemVisible('invoiceStatus',false)
  }
  if (_this.voInfo.getValue('licenseStatus') === 'Obtained') {
    _this.voInfo.setItemVisible('licenseNo',true)
    _this.voInfo.setItemVisible('licenseApproveDate',true)
    _this.voInfo.setItemVisible('licenseExpiryDate',true)
    _this.voInfo.setItemVisible('licenseDate',true)
  } else {
    _this.voInfo.setItemVisible('licenseNo',false)
    _this.voInfo.setItemVisible('licenseApproveDate',false)
    _this.voInfo.setItemVisible('licenseExpiryDate',false)
    _this.voInfo.setItemVisible('licenseDate',false)
  }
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
        dataFormId="contractissue-ContractFollowInfo"
        dataReady={dataReady}
        formReady={formReady}
        params={{contractApplyId: props.contractApplyId}}
        saveMessageEnable={false}
        reading={true}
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
