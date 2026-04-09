<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';
import {nextTick, reactive} from 'vue';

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
  _this.invoiceTerm = _this.voinfo.getValue('contractInvoiceTerm');
  _this.invoiceTermAcceptance = _this.voinfo.getValue('contractInvoiceTermAcceptance');
  _this.invoiceStatus = _this.voinfo.getValue('contractInvoiceStatus');
  _this.invoiceDate = _this.voinfo.getValue('contractInvoiceDate');
  _this.invoiceDate2 = _this.voinfo.getValue('invoiceDate');
  _this.noInvoicingReasonClass = _this.voinfo.getValue('contractNoInvoicingReasonClass');
  _this.noInvoicingReason = _this.voinfo.getValue('contractNoInvoicingReason');
  _this.voinfo.addValidate('checkInvoiceTerm',(text,record)=>{
    return new Promise((resolve,reject)=>{
      if(record.equipmentSource!=='国产设备'){
        if((record.invoiceTermAcceptance==null||record.invoiceTermAcceptance==undefined)&&(record.invoiceTerm==null||record.invoiceTerm==undefined)){
          resolve({
              passed: false,
              message: "请输入起租后或验收后任一期限即可",
            });
        }else{
          resolve({
              passed: true,
            });
        }
      }else{
        if(text!==null||text!==undefined){
          resolve({
              passed: true,
            });
        }else{
          resolve({
            passed: false,
              message: "此项必输",
          })
        }
      }
      
    })
  })
  _this.voinfo.setItemLabelStyle('invoiceTerm', {color: 'red'})
  _this.voinfo.setItemTemplate('invoiceTerm', (text) => {
    let invoiceStatus = _this.voinfo.getValue('invoiceStatus');
    let required = invoiceStatus==='UnObtained'||invoiceStatus==='PartObtained';
    return <div style={{display: 'flex', alignItems: 'center', whiteSpace: 'nowrap'}}><span>起租后</span>
      <NumberInput value={_this.voinfo.getValue('invoiceTerm')} min={0}
      class={_this.voinfo.getValue('invoiceTerm')===props.originData['invoiceTerm']?required?'ro-inputNumber-required':'':'ro-inputNumber-diff'}
                   onChange={e => _this.voinfo.setValue('invoiceTerm', e)} readOnly={props.readOnly || !state.isBusinessFlag}/>
      个自然日{_this.voinfo.getValue('equipmentSource')!=='国产设备'&&<>
      或验收后
      <NumberInput value={_this.voinfo.getValue('invoiceTermAcceptance')} min={0}
      class={_this.voinfo.getValue('invoiceTermAcceptance')===props.originData['invoiceTermAcceptance']?required?'ro-inputNumber-required':'':'ro-inputNumber-diff'}
                   onChange={e =>{ 
                    _this.voinfo.setValue('invoiceTermAcceptance', e);
                    nextTick(()=>{
                    _this.voinfo.validateItem('invoiceTerm')
                   })
                   }} readOnly={props.readOnly || !state.isBusinessFlag}/>
      <span>个自然日</span>
      </>}</div>
  })
  if(_this.invoiceStatus === 'ObtainedPaper'){
    _this.dictItems = _this.voinfo.getDictItems('invoiceStatus')
    _this.voinfo.setItemDict('invoiceStatus', ()=>{
      return _this.dictItems.filter(item => ['ObtainedPaper','UnObtained','NoObtained', 'ExemptApproval'].contains(item.code));
    });
  } else if(_this.invoiceStatus === 'ObtainedElectron'){
    _this.dictItems = _this.voinfo.getDictItems('invoiceStatus')
    _this.voinfo.setItemDict('invoiceStatus', ()=>{
      return _this.dictItems.filter(item => ['ObtainedElectron','UnObtained','NoObtained', 'ExemptApproval'].contains(item.code));
    });
  } else if(_this.invoiceStatus === 'ObtainedStamp'){
    _this.dictItems = _this.voinfo.getDictItems('invoiceStatus')
    _this.voinfo.setItemDict('invoiceStatus', ()=>{
      return _this.dictItems.filter(item => ['ObtainedStamp','UnObtained','NoObtained', 'ExemptApproval'].contains(item.code));
    });
  } else if(_this.invoiceStatus === 'ObtainedCopy'){
    _this.dictItems = _this.voinfo.getDictItems('invoiceStatus')
    _this.voinfo.setItemDict('invoiceStatus', ()=>{
      return _this.dictItems.filter(item => ['ObtainedCopy','UnObtained','NoObtained', 'ExemptApproval'].contains(item.code));
    });
  } else if(_this.invoiceStatus === 'PartObtained'){
    _this.dictItems = _this.voinfo.getDictItems('invoiceStatus')
    _this.voinfo.setItemDict('invoiceStatus', ()=>{
      return _this.dictItems.filter(item => ['PartObtained','UnObtained','NoObtained', 'ExemptApproval'].contains(item.code));
    });
  } else {
    _this.dictItems = _this.voinfo.getDictItems('invoiceStatus')
    _this.voinfo.setItemDict('invoiceStatus', ()=>{
      return _this.dictItems.filter(item => ['UnObtained','NoObtained', 'ExemptApproval'].contains(item.code));
    });
  }

}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo
  const invoiceStatus = _this.voinfo.getValue('invoiceStatus')
  _this.voinfo.setItemOnChange('invoiceStatus', (value) => {
    _this.$rest.post('/InvoiceHandover/getHandoverStatus',{contractId:props.contractId,handoverStatus:value},undefined,'after').then((res) => {
      if(res.code=="00000000"){
        invoiceStatusChangeEvent(value)
      } else {
        _this.$Message.error(res.msg)
        _this.voinfo.setValue('invoiceStatus',invoiceStatus)
        return
      }
    })
  })
  invoiceStatusChangeEvent(_this.voinfo.getValue('invoiceStatus'))

  const roles = _this.$cache.getUser().roles;
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0512' || item.code === 'R0511' || item.code === 'R0510') state.isBusinessFlag = true
    })
  }
  if(!state.isBusinessFlag){
    _this.voinfo.setValueReadonly('invoiceStatus', true)
    _this.voinfo.setValueReadonly('invoiceDate', true)
  } else {
    _this.voinfo.setValueReadonly('invoiceStatus', false)
  }
  onValuesChange(undefined,_this.voinfo.getData(),undefined)
}

const invoiceStatusChangeEvent = (value) => {
  if (value === 'ObtainedPaper' || value === 'ObtainedElectron' || value === 'ObtainedStamp' || value === 'ObtainedCopy') {
    if(state.isBusinessFlag){
      _this.voinfo.setValueReadonly('invoiceDate', false)
    }
    _this.voinfo.setItemRequired('invoiceDate', true)
    _this.voinfo.setItemLabelPrefix('invoiceTerm','')
  } else if (value === 'UnObtained'){
    // _this.voinfo.setItemRequired('invoiceTerm',true)
    _this.voinfo.setItemLabelPrefix('invoiceTerm',<div style={{    display:' inline-block',
    marginInlineEnd:'4px',
    color: '#ff4d4f',
    fontSize: '14px'}}>*</div>)
    _this.voinfo.setValueReadonly('invoiceDate', true)
    _this.voinfo.setItemRequired('invoiceDate', false)
    nextTick(()=>{
      _this.voinfo.setValue('invoiceDate', null)
    })
  } else if (value === 'NoObtained'){
    _this.voinfo.setItemLabelPrefix('invoiceTerm','')
    _this.voinfo.setValueReadonly('invoiceDate', true)
    _this.voinfo.setItemRequired('invoiceDate', false)
    nextTick(()=>{
      _this.voinfo.setValue('invoiceDate', null)
    })
  } else if ( value === 'ExemptApproval'){
    _this.voinfo.setItemLabelPrefix('invoiceTerm','')
    _this.voinfo.setValueReadonly('invoiceDate', true)
    _this.voinfo.setItemRequired('invoiceDate', false)
    nextTick(()=>{
      _this.voinfo.setValue('invoiceDate', null)
    })
  }else if( value === 'PartObtained'){
    if(state.isBusinessFlag){
      _this.voinfo.setValueReadonly('invoiceDate', false)
    }
    _this.voinfo.setItemRequired('invoiceDate', true)
    _this.voinfo.setItemLabelPrefix('invoiceTerm',<div style={{    display:' inline-block',
      marginInlineEnd:'4px',
      color: '#ff4d4f',
      fontSize: '14px'}}>*</div>)
  }
}

const isFlow = (cb) => {
  if (_this.invoiceStatus !== _this.voinfo.getValue('invoiceStatus')) {
    return true;
  }
  return false;
}

const isChange = (cb) => {
  if((_this.voinfo.getValue('invoiceStatus') === 'ObtainedPaper' || _this.voinfo.getValue('invoiceStatus') === 'ObtainedElectron' || _this.voinfo.getValue('invoiceStatus') === 'ObtainedStamp' ||
      _this.voinfo.getValue('invoiceStatus') === 'ObtainedCopy' || _this.voinfo.getValue('invoiceStatus') === 'PartObtained') && _this.invoiceStatus != _this.voinfo.getValue('invoiceStatus')){
    _this.$Message.warn('发票状态不支持从其他状态改为“部分取得/已取得”')
    return 'warning';
  }
  if (_this.invoiceTerm !== _this.voinfo.getValue('invoiceTerm')
      || _this.invoiceTermAcceptance !== _this.voinfo.getValue('invoiceTermAcceptance')
      || _this.invoiceStatus !== _this.voinfo.getValue('invoiceStatus')
      || _this.invoiceDate !== _this.voinfo.getValue('invoiceDate')
      || _this.noInvoicingReasonClass !== _this.voinfo.getValue('noInvoicingReasonClass')
      || _this.noInvoicingReason !== _this.voinfo.getValue('noInvoicingReason')) {
    return true;
  }
  return false;
}

const isChangeHandoverStatus = () => {
  let value = _this.voinfo.getValue('invoiceStatus')
  return new Promise((resolve, reject) => {
    _this.$rest.post('/InvoiceHandover/getHandoverStatus',{contractId:props.contractId,handoverStatus:value},undefined,'after').then((res) => {
      if(res.code!="00000000"){
        _this.$Message.error(res.msg)
          reject(res.msg);
      } else {
         resolve(true);
      }
    })
  })
}

const getData = (cb) => {
  return _this.voinfo.getData();
}
const validate = (cb) => {
  _this.voinfo.validate(cb)
}
const saveData = (cb) => {
  if((_this.voinfo.getValue('invoiceStatus') === 'ObtainedPaper' || _this.voinfo.getValue('invoiceStatus') === 'ObtainedElectron' || _this.voinfo.getValue('invoiceStatus') === 'ObtainedStamp' ||
      _this.voinfo.getValue('invoiceStatus') === 'ObtainedCopy' || _this.voinfo.getValue('invoiceStatus') === 'PartObtained') && _this.invoiceStatus != _this.voinfo.getValue('invoiceStatus')){
    _this.$Message.warn('发票状态不支持从其他状态改为“部分取得/已取得”')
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
        dataFormId="follow-FollowMattersInvoiceChangeInfo"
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
  isChangeHandoverStatus,
  isFlow,
  isChange,
  getData,
  validate
}))
</script>
<style lang='less'>

</style>
