<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button,} from '@amix/components';


let _this  = getCurrentInstance().proxy
const props = defineProps(['contractApplyId','readOnly','compareL','compareR','compareId','showDiff'])

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if(_this.voInfo.getValue('virtualAccount') === 'Y'){
    _this.voInfo.setItemVisible('companyAccountName',false)
    _this.voInfo.setItemVisible('companyBankName',false)
    _this.voInfo.setItemVisible('companyAccountNumber',false)
    _this.voInfo.setItemVisible('virtualAccountName',true)
    _this.voInfo.setItemVisible('virtualOpeningBank',true)
    _this.voInfo.setItemVisible('virtualAccountNo',true)
  } else {
    _this.voInfo.setItemVisible('companyAccountName',true)
    _this.voInfo.setItemVisible('companyBankName',true)
    _this.voInfo.setItemVisible('companyAccountNumber',true)
    _this.voInfo.setItemVisible('virtualAccountName',false)
    _this.voInfo.setItemVisible('virtualOpeningBank',false)
    _this.voInfo.setItemVisible('virtualAccountNo',false)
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
        dataFormId="contractissue-LessorBaseInfo"
        dataReady={dataReady}
        formReady={formReady}
        params={{contractApplyId: props.contractApplyId}}
        saveMessageEnable={false}
        reading={props.readOnly}
        compareL={props.compareL}
        contextPath="mid"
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
