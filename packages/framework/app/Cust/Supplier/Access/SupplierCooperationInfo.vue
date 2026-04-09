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
  suppAccessId: String,
  setItemRequiredByCode: Function
})
const _this = getCurrentInstance().proxy;
_this.roReadOnly = props.readOnly

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setItemOnChange('guaranteeType', value => guaranteeTypeChangeEvent());
  guaranteeTypeChangeEvent();
}

const guaranteeTypeChangeEvent = () =>{
  let guaranteeType = _this.voinfo.getValue('guaranteeType');
  if(guaranteeType === undefined || guaranteeType === null || guaranteeType === ''){
    guaranteeType = '';
    _this.voinfo.setItemRequired('signType', false);
  }else{
    _this.voinfo.setItemRequired('signType', true);
  }
  if(guaranteeType.includes('Buyback')){
    _this.voinfo.setItemRequired('buybackConsidScheme', true);
    props.setItemRequiredByCode&&props.setItemRequiredByCode('buybackCreditAmt', true);
  }else{
    _this.voinfo.setItemRequired('buybackConsidScheme', false);
    props.setItemRequiredByCode&&props.setItemRequiredByCode('buybackCreditAmt', false);
  }
  if(guaranteeType.includes('Deposit')){
    props.setItemRequiredByCode&&props.setItemRequiredByCode('depositCreditAmt', true);
  }else {
    props.setItemRequiredByCode&&props.setItemRequiredByCode('depositCreditAmt', false);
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
    <div class='supplier-SupplierCooperationInfo'>
      <DetailInfo
          dataFormId="supplier-SupplierCooperationInfo"
          params={{suppAccessId: props.suppAccessId}}
          formReady={formReady}
          saveMessageEnable={false}
          contextPath={'cust'}
          reading={_this.roReadOnly}
      />
    </div>
  )
}

defineExpose({
  saveInfo,
  saveWithoutValidate
})
</script>
<style lang="less">
.supplier-SupplierCooperationInfo {
  #buybackConsidScheme{
    width: 100% !important;
  }
  .ro-item label{
    display: flex;
    line-height: 20px !important;
    margin: 10px 0px;
    white-space: normal;
  }


}
</style>
