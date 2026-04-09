xz<template>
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
  _this.voinfo = voinfo
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo
  _this.voinfo.setItemOnChange('licenseSituation',(value)=>{
    acceptanceSituationChangeEvent(value)
  })
  acceptanceSituationChangeEvent(_this.voinfo.getValue('licenseSituation'))
}

const acceptanceSituationChangeEvent = (value)=>{
  if(value === 'UnableObtained'){
    _this.voinfo.setItemVisible('noLicenseReason',true)
    _this.voinfo.setItemRequired('noLicenseReason',true)
  } else {
    _this.voinfo.setItemVisible('noLicenseReason',false)
    _this.voinfo.setItemRequired('noLicenseReason',false)
    _this.voinfo.setValue('noLicenseReason','')
  }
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
const render = () => {
  return <div>
    <DetailInfo
        dataFormId="follow-LicenseOverdueInfo"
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
}))
</script>
<style lang='less'>

</style>
