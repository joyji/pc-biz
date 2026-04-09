<template>
  <component :is='_renderCapitalStructureInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  param : Object
})

const formReady = (voinfo) =>{
  _this.voInfo = voinfo
  _this.certTypeDictItems = _this.voInfo.getDictItems('idType')
  _this.voInfo.addValidate("checkCertNo", (value, object) => {
    return new Promise((resolve, reject) => {
      if (_this.voInfo.getValue("idType") === 'document_type1') {
        if (value && value.length === 18 && /^[0-9]*$/.test(value.substr(0,17))
            && (/^[0-9]*$/.test(value.substr(17,1)) || value.substr(17,1) === 'X' || value.substr(17,1) === 'x' )
            && value.substr(6,8) > 19010101 && value.substr(6,8) < 20991231) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "请输入18位公民身份证",
          });
        }
      } else if (_this.voInfo.getValue("idType") === 'document_type.6') {
        if (value.length > 12 || /^[0-9]*$/.test(value)) {
          resolve({
            passed: false,
            message: "护照号码不得超过12位,前三位为国际代码",
          });
        } else {
          resolve({ passed: true });
        }
      } else if (_this.voInfo.getValue("idType") === 'document_type7') {
        if (value && value.length === 9 && (value.substr(0,1) === 'H' || value.substr(0,1) ==='M')
            && /^[0-9]*$/.test(value.substr(2, 7)) && (/^[0-9]*$/.test(value.substr(1, 1)) || value.substr(1, 1) === 'A')) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "必须为9位，HA/MA/H/M开头，后面数字",
          });
        }
      } else if (_this.voInfo.getValue("idType") === 'document_type8') {
        if (value.length !== 8 || !/^[0-9]*$/.test(value)) {
          resolve({
            passed: false,
            message: "台湾居民往来大陆通行证错误",
          });
        } else {
          resolve({ passed: true });
        }
      } else if (_this.voInfo.getValue("idType") === 'document_type16') {
        if (value.length === 18) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "请输入18位统一社会信用代码",
          });
        }
      } else if (_this.voInfo.getValue("idType") === 'document_type15') {
        if (value &&  value.length >= 50) {
          resolve({
            passed: false,
            message: "其他证件编号不得超过50位",
          });
        } else {
          resolve({ passed: true });
        }
      } else {
        resolve({ passed: true });
      }
    });
  });
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if(props.param.isAdd === 'Y'){
    _this.voInfo.setValue("custId", props.param.custId)
  }

  _this.voInfo.setItemOnChange('shareholderCustType', (value) => initDictByShareholderCustType(value));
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
if(!props.param.readOnly){
  if('Y' === props.param.isUpdate){
    _this.voInfo.setValueReadonly('shareholderName',true)
              _this.voInfo.setValueReadonly('shareholderCustType',true)
              _this.voInfo.setValueReadonly('idNo',true)
              _this.voInfo.setValueReadonly('idType',true)
              _this.voInfo.setValueReadonly('regCapCurrency',true)
              _this.voInfo.setValueReadonly('legalName',true)
              _this.voInfo.setValueReadonly('address',true)
              _this.voInfo.setValueReadonly('mainBiz',true)
  }
    
  _this.voInfo.setItemSuffix('shareholderName', () => {
    return (
        <DataTablePicker
            dataFormId="cust-all_customer_pick"
            pageSize={10}
            openAdSearch={true}
            title = '请选择关联企业'
            onOk={(e, row) => {
              row && _this.voInfo.setData({
                shareholderName: row.custName,
                shareholderCustType: row.custType === 'CUST_INFO_COMPANY' ? 'Enterprise' : row.custType === 'CUST_INFO_PERSON' ? 'Individual' : '',
                idNo: row.custCertificateNo,
                idType: row.custCertificateType,
                regCapCurrency: row.custType === 'CUST_INFO_COMPANY' ? row.regCapAmt : 0.00,
                legalName: row.custType === 'CUST_INFO_COMPANY' ? row.legalName : '',
                address: row.custType === 'CUST_INFO_COMPANY' ? row.regAddressDetail : '',
                mainBiz: row.custType === 'CUST_INFO_COMPANY' ? row.bizScope : '',
              });
              _this.voInfo.setValueReadonly('shareholderName',true)
              _this.voInfo.setValueReadonly('shareholderCustType',true)
              _this.voInfo.setValueReadonly('idNo',true)
              _this.voInfo.setValueReadonly('idType',true)
              _this.voInfo.setValueReadonly('regCapCurrency',true)
              _this.voInfo.setValueReadonly('legalName',true)
              _this.voInfo.setValueReadonly('address',true)
              _this.voInfo.setValueReadonly('mainBiz',true)
            }}
        />
    );
  });
   _this.voInfo.setItemText('shareholderName',()=>{
      return (<div style={{display:'flex'}}><Button onClick={clear} type={'thirdly'}>{'清除'}</Button> </div>)
    })
}
}
const clear =() =>{
   _this.voInfo.setData({
                shareholderName: null,
                shareholderCustType:null,
                idNo:null,
                idType:null,
                regCapCurrency:0.00,
                legalName:null,
                address:null,
                mainBiz:null
              });
    _this.voInfo.setValueReadonly('shareholderName',false)
    _this.voInfo.setValueReadonly('shareholderCustType',false)
    _this.voInfo.setValueReadonly('idNo',false)
    _this.voInfo.setValueReadonly('idType',false)
    _this.voInfo.setValueReadonly('regCapCurrency',false)
    _this.voInfo.setValueReadonly('legalName',false)
    _this.voInfo.setValueReadonly('address',false)
    _this.voInfo.setValueReadonly('mainBiz',true)


}

const initDictByShareholderCustType = (value) => {
  if (value === 'Enterprise' || value === 'TradeCustomer'){
    _this.voInfo.setItemDict('idType', _this.certTypeDictItems.filter(item => item.code === 'document_type15' || item.code === 'document_type16'))
    if(!_this.voInfo.getValue('idType')) _this.voInfo.setValue('idType','document_type16')
    if (_this.voInfo.getValue('idType') !=='document_type15' && _this.voInfo.getValue('idType') !=='document_type16') _this.voInfo.setValue('idType','document_type16')
    _this.voInfo.addValidate('shareholderName',(value, object)=>{
      return  new Promise((resolve, reject) => {
        if (!/^[\u4E00-\u9FA5A-Za-z（）]{0,100}$/.test(value)) {
          resolve({
            passed: false,
            message: "股东名称错误",
          });
        } else {
          resolve({ passed: true });
        }
          
      })
    })
   
  } else if (value === 'Individual'){
    _this.voInfo.setItemDict('idType', _this.certTypeDictItems.filter(item => item.code !== 'document_type16'))
    if(!_this.voInfo.getValue('idType'))_this.voInfo.setValue('idType','document_type1')
    if (_this.voInfo.getValue('idType') ==='document_type16') _this.voInfo.setValue('idType','document_type1')
  }
}

const addSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.info(err.message)
    }
    cb(err, values)
  })
}
const update = (cb) => {
  _this.voInfo.update((err, values) => {
    if (err) {
      _this.$Message.info(err.message)
    }
    cb(err, values)
  })
}
const saveCapitalStructureInfo = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      // _this.$refresh()
    }
    cb(err, values)
  })
}

const getData = () => {
  return _this.voInfo
}

const _renderCapitalStructureInfo = () => {
  return (
      <DetailInfo
          dataFormId="cust-CapitalStructureInfo"
          dataReady={dataReady}
          formReady={formReady}
          contextPath={'cust'}
          disabledContainer={true}
          reading={props.param.readOnly}
          params={{id: props.param.id,custId:props.param.custId}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  addSave,
  getData
})
</script>
<style lang='less'>

</style>
