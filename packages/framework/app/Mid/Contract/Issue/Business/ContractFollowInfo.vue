<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';
import {onUnmounted} from "vue";

const props = defineProps([
  "param",
  "readOnly",
  "contractApplyId",
  'compareL','compareR','compareId','showDiff','ready'
])
const _this = getCurrentInstance().proxy;
let insThis = {}

const linkStyle={display: 'flex',alignItems: 'center',height: '32px'};

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

const formReady = (voinfo) => {
  insThis.voinfo = voinfo;
}

const dataReady = (voinfo) => {
  insThis.voinfo = voinfo;
  props.ready&&props.ready()
  if(insThis.voinfo.getValue('bizDirectionBig') !== '01'){
    insThis.voinfo.setItemVisible('licenseStatus',false)
    insThis.voinfo.setItemRequired('licenseStatus',false)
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
}

const licenseStatusChangeEvent = (value)=> {
  if (value === 'Obtained') {
    insThis.voinfo.setItemVisible('licenseNo',true)
    insThis.voinfo.setItemRequired('licenseNo',true)
    insThis.voinfo.setItemVisible('licenseApproveDate',true)
    insThis.voinfo.setItemRequired('licenseApproveDate',true)
    insThis.voinfo.setItemVisible('licenseExpiryDate',true)
    insThis.voinfo.setItemRequired('licenseExpiryDate',true)
    insThis.voinfo.setItemVisible('licenseDate',true)
  } else {
    insThis.voinfo.setItemVisible('licenseNo',false)
    insThis.voinfo.setItemRequired('licenseNo',false)
    insThis.voinfo.setItemVisible('licenseApproveDate',false)
    insThis.voinfo.setItemRequired('licenseApproveDate',false)
    insThis.voinfo.setItemVisible('licenseExpiryDate',false)
    insThis.voinfo.setItemRequired('licenseExpiryDate',false)
    insThis.voinfo.setItemVisible('licenseDate',false)
    insThis.voinfo.setValue('licenseNo','')
    insThis.voinfo.setValue('licenseApproveDate',null)
    insThis.voinfo.setValue('licenseExpiryDate',null)
    insThis.voinfo.setValue('licenseDate',null)
  }
  // “业务方向（大类）=医疗普惠”&“业务方向（小类）≠宠物诊疗”&“许可证状态=已取得”时，许可证编号、许可证批准日、许可证到期日必填（可选长期有效）；其他情况下，这些字段非必填。
  if (value === 'Obtained' && insThis.voinfo.getValue('bizDirectionBig') === "01" && insThis.voinfo.getValue('bizDirectionSmall') !== "0103") {
    insThis.voinfo.setItemRequired('licenseNo', true)
    insThis.voinfo.setItemRequired('licenseApproveDate', true)
    insThis.voinfo.setItemRequired('licenseExpiryDate', true)
  } else {
    insThis.voinfo.setItemRequired('licenseNo', false)
    insThis.voinfo.setItemRequired('licenseApproveDate', false)
    insThis.voinfo.setItemRequired('licenseExpiryDate', false)
  }
  if (!props.readOnly) {
    insThis.voinfo.setItemNotes('licenseExpiryDate', () => {
      return <a style={linkStyle} onClick={initBizLicenseExpireDate}>长期有效</a>
    });
  }
}

const initBizLicenseExpireDate = () => {
  insThis.voinfo.setValue('licenseExpiryDate', '2099-12-31')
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
        dataFormId="contractissue-ContractFollowInfo"
        dataReady={dataReady}
        formReady={formReady}
        reading={props.readOnly}
        contextPath="mid"
        saveMessageEnable={false}
        params={{
          contractApplyId: props.contractApplyId
        }}
        compareL={props.compareL}
        compareR={props.compareR}
        compareId={props.compareId}
        showDiff={props.showDiff}
        columnNumber={props.compareId?1:0}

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
