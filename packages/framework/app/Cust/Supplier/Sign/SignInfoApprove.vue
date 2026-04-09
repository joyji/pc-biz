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
  isApprove: String,
  isNeedPrintChangeEvent: Function,
  taskDefKey: String,
  suppCoopSignId: String,
  setSignInfoApproveReady:Function
})
const _this = getCurrentInstance().proxy;
_this.roReadOnly = props.readOnly


const formReady = (voinfo) => {
  _this.voinfo = voinfo
  const isNeedPrint = _this.voinfo.getValue('isNeedPrint');
  props.isNeedPrintChangeEvent && props.isNeedPrintChangeEvent(isNeedPrint)
  _this.voinfo.setItemOnChange('isNeedPrint', value => props.isNeedPrintChangeEvent(value));
  const isStdContract = _this.voinfo.getValue('isStdContract');
  isStdContractChangeEvent(isStdContract);
  _this.voinfo.setItemOnChange('isStdContract', value => isStdContractChangeEvent(value));
  setReadOnlyItems();
  if (!_this.roReadOnly && (props.taskDefKey === 'CooperationSignFlow_08' || props.taskDefKey === 'CooperationSignFlow_09')){
    if (props.taskDefKey === 'CooperationSignFlow_09'){
      _this.voinfo.setItemNotes('dueDate', () => {
        return <a style={{display:'inline-block',height:'100%',lineHeight:'32px'}} onClick={() => longTermEffective()} type='primary'>长期有效</a>;
      }, true);
      _this.voinfo.setValueReadonly("signDate", false);
      _this.voinfo.setValueReadonly("dueDate", false);
      _this.voinfo.setItemRequired('signDate',true);
      _this.voinfo.setItemRequired('dueDate',true);
    }
    _this.voinfo.setValueReadonly("isNeedPrint", false);
  }
}
const dataReady = ()=>{
  props.setSignInfoApproveReady&&props.setSignInfoApproveReady()
}

const longTermEffective = () => {
  _this.voinfo.setValue('dueDate','2099-12-31')
}

const setReadOnlyItems = () => {
  if(!_this.roReadOnly){
    _this.voinfo.setValueReadonly("isStdContract", true);
    _this.voinfo.setValueReadonly("entEntity", true);
    _this.voinfo.setValueReadonly("nonStdRemarks", true);
    _this.voinfo.setValueReadonly("signRemarks", true);
    _this.voinfo.setValueReadonly("isNeedPrint", true);
  }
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
      <DetailInfo
          dataFormId="supplier-SignInfo"
          params={{suppCoopSignId: props.suppCoopSignId}}
          formReady={formReady}
          dataReady={dataReady}
          saveMessageEnable={false}
          reading={_this.roReadOnly}
          contextPath={'cust'}
      />
  )
}

defineExpose({
  saveInfo,
  saveWithoutValidate,
  getValue,
  setItemRequired
})
</script>
<style lang="less">

</style>
