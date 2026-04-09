<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button,} from '@amix/components';

const props = defineProps({
  contractApplyId: String,
  contractId: String,
  readOnly: Boolean,
  showContractAcceptanceInfo:Function
})
const _this = getCurrentInstance().proxy;
let insThis = {}
const formReady = (voinfo) => {
  insThis.voinfo = voinfo;
}

const dataReady = (voinfo) => {
  insThis.voinfo = voinfo;
  if(insThis.voinfo.getValue('bizDirectionBig') !== '01'){
    insThis.voinfo.setItemVisible('licenseStatus',false)
  }
  insThis.voinfo.setItemOnChange('licenseStatus',(value)=>{
    licenseStatusChangeEvent(value)
  })
  licenseStatusChangeEvent(insThis.voinfo.getValue('licenseStatus'))

  insThis.voinfo.addValidate("beforeToday", (value, object) => {
    return new Promise((resolve, reject) => {
      if (value == null || Date.parse(value) <= new Date().getTime()) {
        resolve({ passed: true });
      } else {
        resolve({
          passed: false,
          message: "必须小于等于当前日期",
        });
      }
    });
  });

  insThis.voinfo.addValidate("afterToday", (value, object) => {
    return new Promise((resolve, reject) => {
      if (value == null || Date.parse(value) >= new Date().setHours(0,0,0,0)) {
        resolve({ passed: true });
      } else {
        resolve({
          passed: false,
          message: "必须大于等于当前日期",
        });
      }
    });
  });

  if(insThis.voinfo.getValue('acceptanceStatus') != 'NoAccepted'){
    props.showContractAcceptanceInfo&&props.showContractAcceptanceInfo();
  }

}

const licenseStatusChangeEvent = (value)=> {
  if (value === 'Obtained') {
    insThis.voinfo.setItemVisible('licenseNo',true)
    insThis.voinfo.setItemVisible('licenseApproveDate',true)
    insThis.voinfo.setItemVisible('licenseExpiryDate',true)
    insThis.voinfo.setItemVisible('licenseDate',true)
  } else {
    insThis.voinfo.setItemVisible('licenseNo',false)
    insThis.voinfo.setItemVisible('licenseApproveDate',false)
    insThis.voinfo.setItemVisible('licenseExpiryDate',false)
    insThis.voinfo.setItemVisible('licenseDate',false)
    insThis.voinfo.setValue('licenseNo','')
    insThis.voinfo.setValue('licenseApproveDate',null)
    insThis.voinfo.setValue('licenseExpiryDate',null)
    insThis.voinfo.setValue('licenseDate',null)
  }
}

const saveContractFollowInfo = (cb) => {
  return insThis.voinfo.saveData();
}

const validateContractFollowInfo = (cb) => {
  return insThis.voinfo.validate();
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contractcancel-ContractFollowInfo"
        dataReady={dataReady}
        formReady={formReady}
        reading={props.readOnly}
        contextPath="mid"
        saveMessageEnable={false}
        params={{
          contractId: props.contractId,
          contractApplyId: props.contractApplyId
        }}
    />
  </div>;
}
defineExpose(({
  saveContractFollowInfo,
  validateContractFollowInfo
}))
</script>
<style lang='less'>

</style>
