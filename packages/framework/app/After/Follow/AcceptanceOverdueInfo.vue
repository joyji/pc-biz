<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';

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
  _this.voinfo.setItemOnChange('acceptanceSituation',(value)=>{
    acceptanceSituationChangeEvent(value)
  })
  acceptanceSituationChangeEvent(_this.voinfo.getValue('acceptanceSituation'))
}

const acceptanceSituationChangeEvent = (value)=>{
  if(value === 'UnableAcceptance'){
    _this.voinfo.setItemVisible('unacceptReasonClass',true)
    _this.voinfo.setItemRequired('unacceptReasonClass',true)
    _this.voinfo.setItemVisible('unacceptReason',true)
    _this.voinfo.setItemRequired('unacceptReason',true)
  } else {
    _this.voinfo.setItemVisible('unacceptReasonClass',false)
    _this.voinfo.setItemRequired('unacceptReasonClass',false)
    _this.voinfo.setItemVisible('unacceptReason',false)
    _this.voinfo.setItemRequired('unacceptReason',false)
    _this.voinfo.setValue('unacceptReasonClass','')
    _this.voinfo.setValue('unacceptReason','')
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
        dataFormId="follow-AcceptanceOverdueInfo"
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
  saveWithoutValidate
}))
</script>
<style lang='less'>

</style>
