<template>
  <component :is='_renderEnterpriseRelatedInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,InputSelect} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  param : Object
})

const state = reactive({
    custName:props.param.custName
  })

_this.id = null
const formReady = (voInfo) => {
  _this.voInfo = voInfo

  _this.voInfo.addValidate("checkIdNo", (value, object) => {
    return new Promise((resolve, reject) => {
      if (_this.voInfo.getValue("idType") === 'document_type16') {
        if (value &&  value.length == 18  && /^[A-Z0-9]/.test(value)) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "请输入正确18位统一社会信用代码(大写字符加数字)",
          });
        }
      } else {
        resolve({ passed: true });
      }
    });
  })

     _this.voInfo.addValidate('CheckRegCapCurrency',  (value, object) => {
      return new Promise((resolve, reject) => {
        const reg = new RegExp(`^([1-9][0-9]*)?$`);
        if(!value){
          resolve({ passed: true });

        }
        if(value && value >= 10000 && value < 100000000000){
          resolve({ passed: true });
        }else{
           resolve({
              passed: false,
              message: "注册资本不能小于1万，且小数点前不能超过7位",
            });
        }
      })
    })
}
const getRemoteData = (value) =>{
  return new Promise((resolve,reject)=>{
    _this.$rest.post('/qcc/getQccInfoByApiCode886',{
      custName:value,
      dictCode:'050503'
    }).then(res=>{
      if(res.code==='00000000'){
        resolve(res.data)
      }
    })
  })
}
const getCustInfoFromQCC = (value) =>{
      _this.$rest.post('/qcc/getQccInfoByApiCode735',{
      custName:value,
      dictCode:'050501'
    }).then(res=>{
      if(res.code==='00000000'){
        var obj =JSON.parse(res.data);
        //法人代表
        _this.voInfo.setValue('legalName',  obj.OperName)
        //注册资本（RMB万元）
        _this.voInfo.setValue('regCapCurrency', Number(obj.RegistCapi.split('万元人民币')[0]))
        //注册地址
        _this.voInfo.setItemBottomTip('registerAddress',obj.Address)
      }
    })
    
  }

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if(props.param.isAdd === 'Y'){
    _this.voInfo.setValue("custId",props.param && props.param.custId)

  }
  if(!props.param.readOnly){
    if('Y' === props.param.isUpdate){
      _this.voInfo.setValueReadonly('relatedEntName',true)
      _this.voInfo.setValueReadonly('idType',true)
      _this.voInfo.setValueReadonly('idNo',true)
      _this.voInfo.setValueReadonly('legalName',true)
      _this.voInfo.setValueReadonly('regCapCurrency',true)
      _this.voInfo.setValueReadonly('registerAddress',true)
      _this.voInfo.setValueReadonly('mainBiz',true)
    }
    _this.voInfo.setItemSuffix('relatedEntName', () => {
    return (
        <DataTablePicker
            dataFormId="cust-custEnt_Picker"
            pageSize={10}
            title = '请选择关联企业'
            onOk={(e, row) => {
              row && _this.voInfo.setData({
                relatedEntName: row.custName,
                idType: row.custCertificateType,
                idNo: row.custCertificateNo,
                legalName: row.legalName,
                regCapCurrency: row.regCapAmt,
                registerAddress: row.regAddressDetail,
                mainBiz: row.bizScope
              });
              _this.voInfo.setValueReadonly('relatedEntName',true)
              _this.voInfo.setValueReadonly('idType',true)
              _this.voInfo.setValueReadonly('idNo',true)
              _this.voInfo.setValueReadonly('legalName',true)
              _this.voInfo.setValueReadonly('regCapCurrency',true)
              _this.voInfo.setValueReadonly('registerAddress',true)
              _this.voInfo.setValueReadonly('mainBiz',true)

            }}
        />
    );
  });
   _this.voInfo.setItemText('relatedEntName',()=>{
      return (<div style={{display:'flex'}}><Button onClick={clear} type={'thirdly'}>{'清除'}</Button> </div>)
    })
  }
  
  _this.voInfo.setItemOnChange('relatedEntName', (value) => initRelatedEntNameOnchange(value));
}
const clear =() =>{
   _this.voInfo.setData({
                relatedEntName: null,
                idType:null,
                idNo:null,
                legalName:null,
                regCapCurrency:0.00,
                registerAddress:null,
                mainBiz:null
              });
    _this.voInfo.setValueReadonly('relatedEntName',false)
    _this.voInfo.setValueReadonly('idType',false)
    _this.voInfo.setValueReadonly('idNo',false)
    _this.voInfo.setValueReadonly('legalName',false)
    _this.voInfo.setValueReadonly('regCapCurrency',false)
    _this.voInfo.setValueReadonly('registerAddress',false)
    _this.voInfo.setValueReadonly('mainBiz',false)
  

}

const initRelatedEntNameOnchange = (value) => {
  _this.voInfo.invoke('checkEntName',{"relatedEntName":value}).then((data) => {
    if (!data) {
      _this.voInfo.setValueReadonly('idNo', true);
      _this.voInfo.setValueReadonly('idType', true);
    } else {
      _this.voInfo.setValueReadonly('idNo', false);
      _this.voInfo.setValueReadonly('idType', false);
    }
  })
}

const addSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.warn(err.message)
    }
    cb(err, values)
  })
}
const update = (cb) => {
  // _this.voInfo.setValue("custId",props.param && props.param.custId)
  _this.voInfo.update((err, values) => {
    if (err) {
      _this.$Message.warn(langData.base.appframe.BatchJobConsole.saveFailed + err + '!')
    } else {
      // _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderEnterpriseRelatedInfo = () => {
  return (
      <DetailInfo
          dataFormId="cust-EnterpriseRelatedInfo"
          dataReady={dataReady}
          formReady={formReady}
          disabledContainer={true}
          contextPath={'cust'}
          reading={props.param.readOnly}
          params={{id: props.param.id,custId:props.param.custId}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  addSave  
})
</script>
<style lang='less'>

</style>
