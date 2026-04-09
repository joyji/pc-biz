<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button,CheckBox} from '@amix/components';

const props = defineProps({
  followId: String,
  contractId: String,
  readOnly: Boolean,
  originData:Object,

})
const state = reactive({
  isBusinessFlag:false
})
const _this = getCurrentInstance().proxy;

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  _this.remarks = _this.voinfo.getValue('remarks');
}
const validate = (cb) =>{
  _this.voinfo.validate(cb)
}
const dataReady = (voinfo) => {
  _this.voinfo = voinfo

  const roles = _this.$cache.getUser().roles;
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0512' || item.code === 'R0511' || item.code === 'R0510') state.isBusinessFlag = true
    })
  }
  if(!state.isBusinessFlag){
    _this.voinfo.setValueReadonly('remarks', true)
  }
  onValuesChange(undefined,{remarks:_this.voinfo.getData()['remarks']},undefined)

}

const isChange = (cb) => {
  if(_this.remarks !== _this.voinfo.getValue('remarks')){
    return true;
  }
  return false;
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

const getData = (cb) => {
  return _this.voinfo.getData();
}
const onValuesChange = (p,values,allValue) =>{
  Object.keys({remarks:values['remarks']}).map(key=>{
    if((props.originData[key]||'')!==(values[key]||'')){
      _this.voinfo.setItemClass(key,'ro-item-warn')
    }else{
      _this.voinfo.setItemClass(key,'')

    }
  })
}
const render = () => {
  return <div>
    <DetailInfo
        dataFormId="follow-FollowMattersOtherChangeInfo"
        dataReady={dataReady}
        formReady={formReady}
        contextPath="after"
        reading={props.readOnly}
        onValuesChange={onValuesChange}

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
  isChange,
  getData,
  validate
}))
</script>
<style lang='less'>

</style>
