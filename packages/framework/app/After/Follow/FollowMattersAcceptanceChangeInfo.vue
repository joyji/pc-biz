<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, NumberInput} from '@amix/components';
import {reactive} from "vue";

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
  _this.acceptanceTerm = _this.voinfo.getValue('contractAcceptanceTerm');
  _this.acceptanceStatus = _this.voinfo.getValue('contractAcceptanceStatus');
  _this.acceptanceDate = _this.voinfo.getValue('contractAcceptanceDate');
  _this.unacceptReasonClass = _this.voinfo.getValue('contractUnacceptReasonClass');
  _this.unacceptReason = _this.voinfo.getValue('contractUnacceptReason');
  _this.voinfo.setItemLabelStyle('acceptanceTerm', {color: 'red'})
  _this.voinfo.setItemTemplate('acceptanceTerm', (text) => {
    return <div style={{display: 'flex', alignItems: 'center', whiteSpace: 'nowrap',}}><span>起租后</span><NumberInput
        class={text===props.originData['acceptanceTerm']?'':'ro-inputNumber-diff'}
        value={text} min={0} onChange={e => _this.voinfo.setValue('acceptanceTerm', e)} readOnly={props.readOnly || !state.isBusinessFlag}/>个自然日</div>
  })
  if(_this.acceptanceStatus != 'Accepted'){
    _this.dictItems = _this.voinfo.getDictItems('acceptanceStatus')
    _this.voinfo.setItemDict('acceptanceStatus', ()=>{
      return _this.dictItems.filter(item => ['Unaccepted', 'NoAccepted','ExemptApproval'].contains(item.code));
    });
  }
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setItemOnChange('acceptanceStatus', (value) => {
    acceptanceStatusChangeEvent(value)
  })
  acceptanceStatusChangeEvent(_this.voinfo.getValue('acceptanceStatus'))

  const roles = _this.$cache.getUser().roles;
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0512' || item.code === 'R0511' || item.code === 'R0510') state.isBusinessFlag = true
    })
  }
  if(!state.isBusinessFlag){
    _this.voinfo.setValueReadonly('acceptanceStatus', true)
    _this.voinfo.setValueReadonly('acceptanceDate', true)
  } else {
    _this.voinfo.setValueReadonly('acceptanceStatus', false)
  }
  onValuesChange(undefined,_this.voinfo.getData(),undefined)
}

const acceptanceStatusChangeEvent = (value) => {
  if (value === "Accepted") {
    if(state.isBusinessFlag){
      _this.voinfo.setValueReadonly('acceptanceDate', false)
    }
    _this.voinfo.setItemRequired('acceptanceDate', true)
    _this.voinfo.setItemRequired('acceptanceTerm', false)
  } else if (value === 'Unaccepted') {
    _this.voinfo.setValueReadonly('acceptanceDate', true)
    _this.voinfo.setItemRequired('acceptanceDate', false)
    _this.voinfo.setItemRequired('acceptanceTerm', true)
    nextTick(()=>{
      _this.voinfo.setValue('acceptanceDate', null)
    })
  } else if (value === 'NoAccepted') {
    _this.voinfo.setValueReadonly('acceptanceDate', true)
    _this.voinfo.setItemRequired('acceptanceDate', false)
    _this.voinfo.setItemRequired('acceptanceTerm', false)
    nextTick(()=>{
      _this.voinfo.setValue('acceptanceDate', null)
    })
  }
}

const isFlow = (cb) => {
  if (_this.acceptanceStatus !== _this.voinfo.getValue('acceptanceStatus')) {
    return true;
  }
  return false;
}

const isChange = (cb) => {
  if(_this.voinfo.getValue('acceptanceStatus') === 'Accepted' && _this.acceptanceStatus != _this.voinfo.getValue('acceptanceStatus')){
    _this.$Message.warn('验收状态不支持从其他状态改为“已验收”')
    return 'warning';
  }
  if (_this.acceptanceTerm !== _this.voinfo.getValue('acceptanceTerm')
      || _this.acceptanceStatus !== _this.voinfo.getValue('acceptanceStatus')
      || _this.acceptanceDate !== _this.voinfo.getValue('acceptanceDate')
      || _this.unacceptReasonClass !== _this.voinfo.getValue('unacceptReasonClass')
      || _this.unacceptReason !== _this.voinfo.getValue('unacceptReason')) {
    return true;
  }
  return false;
}

const getData = (cb) => {
  return _this.voinfo.getData();
}
const validate = (cb) => {
  _this.voinfo.validate(cb)
}
const saveData = (cb) => {
  if(_this.voinfo.getValue('acceptanceStatus') === 'Accepted' && _this.acceptanceStatus != _this.voinfo.getValue('acceptanceStatus')){
    _this.$Message.warn('验收状态不支持从其他状态改为“已验收”')
    return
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
    if(((props.originData[key]||'')!==(values[key]||''))){
      _this.voinfo.setItemClass(key,'ro-item-warn')
    }else{
      _this.voinfo.setItemClass(key,'')

    }
  })
}
const render = () => {
  return <div>
    <DetailInfo
        dataFormId="follow-FollowMattersAcceptanceChangeInfo"
        dataReady={dataReady}
        formReady={formReady}
        reading={props.readOnly}
        onValuesChange={onValuesChange}
        contextPath="after"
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
  isFlow,
  isChange,
  getData,
  validate
}))
</script>
<style lang='less'>
.ro-item-diff{

}
</style>
