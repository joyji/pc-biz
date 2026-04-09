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
  isNeedPrintChangeEvent: Function,
  suppCoopSignId: String,
  taskDefKey: String,
  setSignInfoApproveReady:Function
})
const _this = getCurrentInstance().proxy;
_this.roReadOnly = props.readOnly


const formReady = (voinfo) => {
  _this.voinfo = voinfo
  if (!_this.roReadOnly && props.taskDefKey === 'CooperationSignFlow_09'){
    _this.voinfo.setItemNotes('dueDate', () => {
      return <a style={{display:'inline-block',height:'100%',lineHeight:'32px'}} onClick={() => longTermEffective()} type='primary'>长期有效</a>;
    }, true);

  }
  const isNeedPrint = _this.voinfo.getValue('isNeedPrint');
  props.isNeedPrintChangeEvent && props.isNeedPrintChangeEvent(isNeedPrint)
  _this.voinfo.setItemOnChange('isNeedPrint', value => props.isNeedPrintChangeEvent(value));
  const isStdContract = _this.voinfo.getValue('isStdContract');
  isStdContractChangeEvent(isStdContract);
  _this.voinfo.setItemOnChange('isStdContract', value => isStdContractChangeEvent(value));
}

const dataReady = ()=>{
  props.setSignInfoApproveReady&&props.setSignInfoApproveReady()
}

const isStdContractChangeEvent = (isStdContract) => {
  if (isStdContract === 'Nonstandard'){
    _this.voinfo.setItemVisible('nonStdRemarks',true)
    _this.voinfo.setItemRequired('nonStdRemarks', true);
  }else {
    _this.voinfo.setItemVisible('nonStdRemarks',false)
    _this.voinfo.setItemRequired('nonStdRemarks', false);
  }
}

const setValue = (code,value) => {
  _this.voinfo.setValue(code,value);
}

const longTermEffective = () => {
  _this.voinfo.setValue('dueDate','2099-12-31')
}

const saveInfo = () => {
  return _this.voinfo.saveData()
}

const saveWithoutValidate = async () => {
  await _this.voinfo.saveWithoutValidate();
  refresh();
}

const refresh = () => {
  _this.voinfo.refresh()
}

const getValue = (code) => {
  return _this.voinfo.getValue(code)
}

const setItemRequired = (code,required) => {
  _this.voinfo.setItemRequired(code, required);
}

const render = () => {
  return (
      <Fieldset legend="签约信息">
        <div style={{color:'red'}}>所选公司主体需先点击【保存】后，才可使用该公司主体进行签约用印</div>
      <DetailInfo
          dataFormId="supplier-SignInfo"
          params={{suppCoopSignId: props.suppCoopSignId}}
          formReady={formReady}
          contextPath={'cust'}
          dataReady={dataReady}
          saveMessageEnable={false}
          reading={_this.roReadOnly}
      />
      </Fieldset>
  )
}

defineExpose({
  saveInfo,
  saveWithoutValidate,
  setItemRequired,
  setValue,
  getValue
})
</script>
<style lang="less">

</style>
