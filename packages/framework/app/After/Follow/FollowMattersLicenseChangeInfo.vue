<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button,CheckBox} from '@amix/components';
import {nextTick, reactive} from "vue";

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
  _this.licenseTerm = _this.voinfo.getValue('contractLicenseTerm');
  _this.licenseStatus = _this.voinfo.getValue('contractLicenseStatus');
  _this.licenseDate = _this.voinfo.getValue('contractLicenseDate');
  _this.noLicenseReason = _this.voinfo.getValue('contractNoLicenseReason');

  _this.voinfo.setItemLabelStyle('licenseTerm',{color:'red'})
  _this.voinfo.setItemTemplate('licenseTerm',(text)=>{
  return <div style={{display:'flex',alignItems:'center',whiteSpace:'nowrap'}}><span>起租后</span><NumberInput
      value={text} min={0} onChange={e => _this.voinfo.setValue('licenseTerm', e)}
      class={text===props.originData['licenseTerm']?'':'ro-inputNumber-diff'}

      readOnly={props.readOnly || !state.isBusinessFlag}/>个自然日</div>
  })
  if(_this.licenseStatus != 'Obtained'){
    _this.dictItems = _this.voinfo.getDictItems('licenseStatus')
    _this.voinfo.setItemDict('licenseStatus', ()=>{
      return _this.dictItems.filter(item => ['UnObtained','NoObtained','ExemptApproval'].contains(item.code));
    });
  }
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo
  _this.voinfo.setItemOnChange('licenseStatus',(value)=>{
    licenseStatusChangeEvent(value)
  })
  licenseStatusChangeEvent(_this.voinfo.getValue('licenseStatus'))

  const roles = _this.$cache.getUser().roles;
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0512' || item.code === 'R0511' || item.code === 'R0510') state.isBusinessFlag = true
    })
  }
  if(!state.isBusinessFlag){
    _this.voinfo.setValueReadonly('licenseStatus', true)
    _this.voinfo.setValueReadonly('licenseDate', true)
  } else {
    _this.voinfo.setValueReadonly('licenseStatus', false)
  }
  onValuesChange(undefined,_this.voinfo.getData(),undefined)

}

const licenseStatusChangeEvent = (value)=>{
  if (value === 'Obtained') {
    _this.voinfo.setValueReadonly('licenseDate', false)
    _this.voinfo.setItemRequired('licenseTerm', false)
  } else if (value === 'UnObtained'){
    _this.voinfo.setValueReadonly('licenseDate', true)
    _this.voinfo.setItemRequired('licenseTerm', true)
    nextTick(()=>{
      _this.voinfo.setValue('licenseDate', null)
    })
  } else if (value === 'NoObtained'){
    _this.voinfo.setValueReadonly('licenseDate', true)
    _this.voinfo.setItemRequired('licenseTerm', false)
    nextTick(()=>{
      _this.voinfo.setValue('licenseDate', null)
    })
  }
}

const isFlow = (cb) => {
  if(_this.licenseStatus !== _this.voinfo.getValue('licenseStatus')){
    return true;
  }
  return false;
}

const getData = (cb) => {
  return _this.voinfo.getData();
}

const isChange = (cb) => {
  if(_this.voinfo.getValue('licenseStatus') === 'Obtained' && _this.licenseStatus != _this.voinfo.getValue('licenseStatus')){
    _this.$Message.warn('许可证状态不支持从其他状态改为“已取得”')
    return 'warning';
  }
  if(_this.licenseTerm !== _this.voinfo.getValue('licenseTerm')
      || _this.licenseStatus !== _this.voinfo.getValue('licenseStatus')
      || _this.licenseDate !== _this.voinfo.getValue('licenseDate')
      || _this.noLicenseReason !== _this.voinfo.getValue('noLicenseReason')){
    return true;
  }
  return false;
}
const validate = (cb) =>{
  _this.voinfo.validate(cb)
}
const saveData = (cb) => {
  if(_this.voinfo.getValue('licenseStatus') === 'Obtained' && _this.licenseStatus != _this.voinfo.getValue('licenseStatus')){
    _this.$Message.warn('许可证状态不支持从其他状态改为“已取得”')
    return 'warning';
  }
  return _this.voinfo.saveData(null, {
    contractId: props.contractId,
  })
}
const saveWithoutValidate = (cb) => {
  return _this.voinfo.saveWithoutValidate(null, {
    contractId: props.contractId,
  });
}
const onValuesChange = (p,values,allValue) =>{
  Object.keys(values).map(key=>{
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
        dataFormId="follow-FollowMattersLicenseChangeInfo"
        dataReady={dataReady}
        formReady={formReady}
        reading={props.readOnly}
        contextPath="after"
        saveMessageEnable={false}
        onValuesChange={onValuesChange}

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
  isFlow,
  isChange,
  getData,
  validate
}))
</script>
<style lang='less'>

</style>
