<!--
 * @Author: xhan4
 * @Date: 2022-05-11 16:31:34
 * @LastEditTime: 2022-05-11 18:05:38
 * @LastEditors: xhan4
 * @Description: TaxRateInfo
-->
<template>
  <component :is="render"/>
</template>

<script lang="jsx" setup>
const props = defineProps({
  readOnly: String,
  suppAccessId: String
})
const _this = getCurrentInstance().proxy;
_this.roReadOnly = props.readOnly

const formReady = (voinfo) => {
  _this.voinfo = voinfo
  if (!_this.roReadOnly){
    prepayRequirementChangeEvent();
    payInvoiceRequirementChangeEvent();
  }
  _this.voinfo.setItemOnChange('prepayRequirement', () => prepayRequirementChangeEvent());
  _this.voinfo.addValidate('checkPrepayRatio', (value,object) => {
    return new Promise((resolve, reject) => {
      let prepayRequirement = _this.voinfo.getValue('prepayRequirement');
      if (value !== undefined || value !== null) {
        value = value * 100;
        if (value < 0 || value > 100){
          resolve({
            passed: false,
            message: '验货前付款比例只允许在0-100之间！'
          })
        }
        if (prepayRequirement === '03'){
          if (value <= 0 || value >= 100){
            resolve({
              passed: false,
              message: '验货前付款比例只允许在0-100之间！'
            })
          }
        }
      }
      resolve({passed:true})
    });
  });
  _this.voinfo.setItemOnChange('payInvoiceRequirement', () => payInvoiceRequirementChangeEvent());
  _this.voinfo.addValidate('checkPayInvoiceRatio', (value,object) => {
    return new Promise((resolve, reject) => {
      let payInvoiceRequirement = _this.voinfo.getValue('payInvoiceRequirement');
      if (value !== undefined || value !== null) {
        value = value * 100;
        if (value < 0 || value > 100){
          resolve({
            passed: false,
            message: '开票前部分付款只允许在0-100之间！'
          })
        }
        if (payInvoiceRequirement === '06'){
          if (value <= 0 || value >= 100){
            resolve({
              passed: false,
              message: '开票前部分付款只允许在0-100之间！'
            })
          }
        }
      }
      resolve({passed:true})
    });
  });
}

const prepayRequirementChangeEvent = () =>{
  let prepayRequirement = _this.voinfo.getValue('prepayRequirement');
  let prepayRatio = _this.voinfo.getValue('prepayRatio');
  if(prepayRequirement === '01'){
    _this.voinfo.setValue('prepayRatio',1);
    _this.voinfo.setValueReadonly('prepayRatio',true);
  }else if(prepayRequirement === '02'){
    _this.voinfo.setValue('prepayRatio',0);
    _this.voinfo.setValueReadonly('prepayRatio',true);
  }else{
    _this.voinfo.setValueReadonly('prepayRatio',false);
    if(prepayRequirement === '03' && (prepayRatio === 1 || prepayRatio === 0)){
      _this.voinfo.setValue('prepayRatio',null);
    }
  }
}

const payInvoiceRequirementChangeEvent = () =>{
  let payInvoiceRequirement = _this.voinfo.getValue('payInvoiceRequirement');
  let payInvoiceRatio = _this.voinfo.getValue('payInvoiceRatio');
  if(payInvoiceRequirement === '04'){
    _this.voinfo.setValue('payInvoiceRatio',1);
    _this.voinfo.setValueReadonly('payInvoiceRatio',true);
  }else if(payInvoiceRequirement === '05'){
    _this.voinfo.setValue('payInvoiceRatio',0);
    _this.voinfo.setValueReadonly('payInvoiceRatio',true);
  }else{
    _this.voinfo.setValueReadonly('payInvoiceRatio',false);
    if(payInvoiceRequirement === '06' && (payInvoiceRatio === 1 || payInvoiceRatio === 0)){
      _this.voinfo.setValue('payInvoiceRatio',null);
    }
  }
}

const saveInfo = () => {
  return _this.voinfo.saveData()
}

const saveWithoutValidate = () => {
  return _this.voinfo.saveWithoutValidate()
}

const render = () => {
  return (
      <DetailInfo
          dataFormId="supplier-SupplierTransactionStructureInfo"
          params={{suppAccessId: props.suppAccessId}}
          formReady={formReady}
          saveMessageEnable={false}
          contextPath={'cust'}
          reading={_this.roReadOnly}
      />
  )
}

defineExpose({
  saveInfo,
  saveWithoutValidate
})
</script>
<style lang="less">

</style>
