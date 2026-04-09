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
  _this.voinfo = voinfo
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo
  _this.voinfo.setItemOnChange('invoiceSituation',(value)=>{
    invoiceSituationChangeEvent(value)
  })
  invoiceSituationChangeEvent(_this.voinfo.getValue('invoiceSituation'))
}

const invoiceSituationChangeEvent = (value)=>{
  if(value === 'UnableObtained'){
    _this.voinfo.setItemVisible('noInvoicingReasonClass',true)
    _this.voinfo.setItemRequired('noInvoicingReasonClass',true)
    _this.voinfo.setItemVisible('noInvoicingReason',true)
    _this.voinfo.setItemRequired('noInvoicingReason',true)
  } else {
    _this.voinfo.setItemVisible('noInvoicingReasonClass',false)
    _this.voinfo.setItemRequired('noInvoicingReasonClass',false)
    _this.voinfo.setItemVisible('noInvoicingReason',false)
    _this.voinfo.setItemRequired('noInvoicingReason',false)
    _this.voinfo.setValue('noInvoicingReasonClass','')
    _this.voinfo.setValue('noInvoicingReason','')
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
        dataFormId="follow-InvoiceOverdueInfo"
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
