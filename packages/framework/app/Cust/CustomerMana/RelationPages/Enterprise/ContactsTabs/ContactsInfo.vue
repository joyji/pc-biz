<template>
  <component :is='_renderContactsInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

import dayjs from 'dayjs'
import {validateIDCard,desensitizationName,desensitizationNo} from '@/utils/functions'
import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
  param : Object,
  contextPath:String
})
_this.id = null;
const state = reactive({
  name:'',
  idNo:'',
  mobilePhone:''
})

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const formReady = (voInfo) => {
   _this.voInfo = voInfo
   _this.voInfo.addValidate("checkCustName", (value, object) => {
    return new Promise((resolve, reject) => {
      if (/^\d{1,}$/.test(value) || !/^[\u4E00-\u9FA5A-Za-z0-9·]+$/.test(value)) {
        resolve({
          passed: false,
          message: "姓名格式错误",
        });
      } else {
        resolve({ passed: true });
      }
    })
  })

   _this.voInfo.addValidate("checkCustCertificateNo", (value, object) => {
    return new Promise((resolve, reject) => {
      if(!value){
        resolve({ passed: true });
      } else if (_this.voInfo.getValue("idType") === 'document_type1') {
        if (validateIDCard(value)) {
              resolve({ passed: true });
        } else {
            resolve({
                passed: false,
                message: "请输入18位正确的公民身份证号码",
              });
        }
      } else if (_this.voInfo.getValue("idType") === 'document_type.6') {
        if (value &&  value.length > 12) {
          resolve({
            passed: false,
            message: "护照号码不得超过12位",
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
      } else {
        resolve({ passed: true });
      }
    });
  });
}
const dataReady1 = (voList)=>{
  voList.setColumnTemplate('custName',(text,item)=>{
    return desensitizationName(text)
  })
  voList.setColumnTemplate('custCertificateNo',(text,item)=>{
      if(item.custCertificateType === 'document_type1'){
        return(<span>{desensitizationNo(4,4,text)}</span>)
      }else{
        return(<span>{desensitizationNo(2,2,text)}</span>)
      }
  })
  voList.setColumnTemplate('telephoneNo',(text,item)=>{      
    if(item.telephoneNo){
        return(<span>{desensitizationNo(4,4,text)}</span>)
      }
  })
}
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  state.name =_this.voInfo.getValue('name')
  state.idNo =_this.voInfo.getValue('idNo')
  state.mobilePhone =_this.voInfo.getValue('mobilePhone')

  if(props.param.isAdd === 'Y'){
    _this.voInfo.setValue("custId", props.param.custId)
  }
   let addressDict = _this.voInfo.getDictItems('position')
    let addressDict1 =  addressDict.filter(i=>i.code !=='8' && i.code !=='9' && i.code !=='10');
  _this.voInfo.setItemDict('position',addressDict1)

  _this.voInfo.setItemOnChange('idNo', (value) => idNoOnchange(value));
  _this.voInfo.setItemOnChange('position', (value) => positionOnchange(value));
  _this.voInfo.setItemOnChange('isRepayContacts', (value) => isRepayContactsOnchange(value));//还款联系人
  _this.voInfo.setItemOnChange('signatoryFlag', (value) => signatoryFlagOnchange(value));//签约
  _this.voInfo.setItemOnChange('isRecipient', (value) => isRecipientOnchange(value));//是否收件人
  _this.voInfo.setItemOnChange('isMiniprogramAllowed', (value) => isMiniprogramAllowedOnchange(value));

  // 初始化不更新小程序查询权限
  initpositionOnchange(_this.voInfo.getValue("position"))
  if(!props.param.readOnly){
    _this.voInfo.setItemSuffix('name', () => {
    return (
        <DataTablePicker
            dataFormId="cust-custInd_Picker_1"
            pageSize={10}
            contextPath="cust"
            title = '请选择联系人'
            dataReady={dataReady1}
            onOk={(e, row) => {
              row && _this.voInfo.setData({
                individualRelationId: row.id,
                name: row.custName,
                idType: row.custCertificateType,
                idNo:row.custCertificateNo,
                mobilePhone:row.telephoneNo,
                householdAddress:row.householdAddress,
                permAddressDetail:row.permAddressDetail
              });
            }}
        />
    );
  });
  }
  

  const roles = _this.$cache.getUser().roles;
  let flag = false
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0205') flag = true
    })
  }
  if (props.param.isAdd === 'Y') {
    if (flag) {
      _this.voInfo.invoke('getUser', {userId:props.param.ownId}).then((data) => {
      if (data) {
        let ownIdDict = []
        ownIdDict.push({
          code:props.param.ownId,
          name:data.data.name
        })
        _this.voInfo.setItemDict('ownid', ownIdDict)
        _this.voInfo.setValue("ownid",props.param.ownId);

      }
    })
  } else {
      _this.voInfo.invoke('getUser', {userId:_this.$cache.getUser().id}).then((data) => {
      if (data) {
        let ownIdDict = []
        ownIdDict.push({
          code:_this.$cache.getUser().id,
          name:data.data.name
        })
        _this.voInfo.setItemDict('ownid', ownIdDict)
        _this.voInfo.setValue("ownid",_this.$cache.getUser().id);

      }
    })
    }
  }
}
const isMiniprogramAllowedOnchange = (value) =>{
  if(value && 'Y' === value){
    _this.voInfo.setItemRequired('mobilePhone',true)
  }else{
    _this.voInfo.setItemRequired('mobilePhone',false)

  }
}

const isRecipientOnchange = (value) => {
    const isRepayContacts = _this.voInfo.getValue("isRepayContacts");
    const signatoryFlag = _this.voInfo.getValue("signatoryFlag");
    const positionFlag = _this.voInfo.getValue("position");
  if (value === 'Y') {
    // _this.voInfo.setItemRequired("email",true);
    _this.voInfo.setItemRequired("deliveryAddress",true);
  } else {
    _this.voInfo.setItemRequired("email",false);
    _this.voInfo.setItemRequired("deliveryAddress",false);
  }
  if(value === 'Y' || isRepayContacts === 'Y' || signatoryFlag ==='Default' || signatoryFlag === 'Other' || positionFlag === '3'){
       _this.voInfo.setItemRequired("mobilePhone",true);
  }else{
      _this.voInfo.setItemRequired("mobilePhone",false);

  }
}

const initpositionOnchange = (value) => {
  const isRepayContacts = _this.voInfo.getValue("isRepayContacts");
  const signatoryFlag = _this.voInfo.getValue("signatoryFlag");
  const isRecipient = _this.voInfo.getValue("isRecipient");

  if (value === '3' || isRepayContacts === 'Y' || isRecipient === 'Y' || signatoryFlag === 'Default' || signatoryFlag === 'Other') {
    _this.voInfo.setItemRequired("mobilePhone",true);
  } else {
    _this.voInfo.setItemRequired("mobilePhone",false);
  }
  if (value === '1' || value === '4') {
    _this.voInfo.setItemRequired("idType",true);
    _this.voInfo.setItemRequired("idNo",true);
  } else {
    _this.voInfo.setItemRequired("idType",false);
    _this.voInfo.setItemRequired("idNo",false);
  }
  if (value === '7') {
    _this.voInfo.setItemVisible('positionOther', true);
    _this.voInfo.setItemRequired("positionOther",true);
  } else {
    _this.voInfo.setItemVisible('positionOther', false);
    _this.voInfo.setItemRequired("positionOther",false);
  }
}

const positionOnchange = (value) => {
  const isRepayContacts = _this.voInfo.getValue("isRepayContacts");
  const signatoryFlag = _this.voInfo.getValue("signatoryFlag");

  // 收件人不更新小程序查询权限
  if (value === '3' || isRepayContacts === 'Y' || signatoryFlag === 'Default' || signatoryFlag === 'Other') {
    _this.voInfo.setItemRequired("mobilePhone",true);
    if (!props.param.readOnly) _this.voInfo.setValue("isMiniprogramAllowed",'Y');
  } else {
    _this.voInfo.setItemRequired("mobilePhone",false);
  }
  if (value === '1' || value === '4') {
    _this.voInfo.setItemRequired("idType",true);
    _this.voInfo.setItemRequired("idNo",true);
  } else {
    _this.voInfo.setItemRequired("idType",false);
    _this.voInfo.setItemRequired("idNo",false);
  }
  if (value === '7') {
    _this.voInfo.setItemVisible('positionOther', true);
    _this.voInfo.setItemRequired("positionOther",true);
  } else {
    _this.voInfo.setItemVisible('positionOther', false);
    _this.voInfo.setItemRequired("positionOther",false);
  }
}

const isRepayContactsOnchange = (value) => {
  const isRecipient = _this.voInfo.getValue("isRecipient");
  const signatoryFlag = _this.voInfo.getValue("signatoryFlag");
  const positionFlag = _this.voInfo.getValue("position");

  if (value === 'Y' || isRecipient === 'Y' || signatoryFlag === 'Default' || signatoryFlag === 'Other' || positionFlag === '3') {
    _this.voInfo.setItemRequired("mobilePhone",true);
  } else {
    _this.voInfo.setItemRequired("mobilePhone",false);
  }
}

const signatoryFlagOnchange = (value) => {
  const isRepayContacts = _this.voInfo.getValue("isRepayContacts");
  const positionFlag = _this.voInfo.getValue("position");
  // 收件人不更新小程序查询权限
  if (value === 'Default' || value === 'Other' || isRepayContacts === 'Y' || positionFlag === '3') {
    _this.voInfo.setItemRequired("mobilePhone",true);
   if (!props.param.readOnly) _this.voInfo.setValue("isMiniprogramAllowed",'Y');
  } else {
    _this.voInfo.setItemRequired("mobilePhone",false);
  }
}

const idNoOnchange = (value) => {
  if (!props.param.readOnly && value && value.length === 18) {
    if (value.substr(16,1)%2 === 0) {
      _this.voInfo.setValue('gender', '2')
    } else {
      _this.voInfo.setValue('gender', '1')
    }
    if(_this.voInfo.getValue('idNo')){
         _this.voInfo.setValue('birthday', value.substr(6,4)+ "-"+value.substr(10,2)+"-"+value.substr(12,2))

    }
      
  }
}
const addSave =(cb)=>{
  if(!_this.voInfo.getValue('idNo') &&  _this.voInfo.getValue('name') && _this.voInfo.getValue('mobilePhone') 
    && (_this.voInfo.getValue('name') !== state.name || _this.voInfo.getValue('mobilePhone') !== state.mobilePhone)){
    //证件号为空 并且 姓名和手机号 不为空 并且发生任意修改调用二要素接口
     _this.$rest.post(`/alibaba/checkTwoElementsVerification`, {
          name:_this.voInfo.getValue('name'),
          inputNumber:_this.voInfo.getValue('mobilePhone'),
          dictCode:'050513'
     },undefined,'cust').then(res =>{
      if(res && '00000000' === res.code && res.data && JSON.parse(res.data).isConsistent === '1'){
          _this.voInfo.setValue('resultTwo','Ckecked')
          save(cb)
      }else{
        //检验不通过或调用接口失败 -> 校验未通过
      
         _this.$Modal.confirm({
              title: '确认',
                content: '该客户姓名及手机号二要素验证不通过，是否继续保存？',
                onOk: () => {
                    _this.voInfo.setValue('resultTwo','NoCkeck')
                    save(cb)
                },
                onCancel: () => { },
            })
      }
     })
  
  }else if(_this.voInfo.getValue('name') && _this.voInfo.getValue('idNo') && _this.voInfo.getValue('mobilePhone') && 
    (_this.voInfo.getValue('name') !== state.name || _this.voInfo.getValue('idNo') !== state.idNo 
    || _this.voInfo.getValue('mobilePhone') !== state.mobilePhone)){
    //姓名 证件号 手机 不为空并且发生任意修改 调用三要素接口
     _this.$rest.post(`/alibaba/checkThreeElementsVerification`, 
                  {
                    name:_this.voInfo.getValue('name'),
                    inputNumber:_this.voInfo.getValue('mobilePhone'),
                    certCode:_this.voInfo.getValue('idNo'),
                    dictCode:'050513'
                  },undefined,'cust').then(res => {
                    let twoCheckFlag = false ;
                    let threeCheckFlag = false ;
                    let msg = ''
                    //三要素校验通过
                    if(res && res.data && '00000000' === res.code && JSON.parse(res.data).isConsistent === '1'){
                          threeCheckFlag = true
                          _this.voInfo.setValue('resultTwo','Ckecked')
                          _this.voInfo.setValue('resultThree','Ckecked')
                          save(cb)
                    }else{
                      //若本次修改字段含“姓名/手机号”字段，则继续调用二要素验证接口
                        if(state.name !== _this.voInfo.getValue('name') || state.mobilePhone !== _this.voInfo.getValue('mobilePhone')){
                            _this.$rest.post(`/alibaba/checkTwoElementsVerification`, {
                            name:_this.voInfo.getValue('name'),
                            inputNumber:_this.voInfo.getValue('mobilePhone'),
                            dictCode:'050513'
                            },undefined,'cust').then(res =>{
                              if(res && res.data && '00000000' === res.code && JSON.parse(res.data).isConsistent === '1'){
                                _this.voInfo.setValue('resultTwo','Ckecked')
                                _this.voInfo.setValue('resultThree','NoCkeck')
                                twoCheckFlag = true
                              }
                              if(!threeCheckFlag && !twoCheckFlag) {
                                msg = '二要素、三要素均'
                              }else if(!threeCheckFlag && twoCheckFlag){
                                msg = '三要素'
                              }else if (!twoCheckFlag && threeCheckFlag){
                                msg = '二要素'
                              }
                              _this.$Modal.confirm({
                                  title: '确认',
                                    content: '该客户姓名/身份证/手机号'+msg+'验证不通过，是否继续保存？',
                                    onOk: () => {
                                      save(cb)
                                    },
                                    onCancel: () => { },
                                })
                            })
                        }else{
                          _this.voInfo.setValue('resultTwo','NoCkeck')
                          _this.voInfo.setValue('resultThree','NoCkeck')
                          save(cb)
                        }
                    }
                  })
  }else{
    //保存
    _this.voInfo.setValue('resultTwo','NoCkeck')
    _this.voInfo.setValue('resultThree','NoCkeck')
    save(cb)
  }
}

const save = (cb) => {
  nextTick(()=>{
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.warn(err.message)
    }
    cb(err, values)
  })
  })

}
const beforevalidate = (cb) => {
    _this.voInfo.validate(cb)

  // return _this.voInfo.validate(error => {
  //   if(!error){
  //     return true
  //   }else{
  //     return false
  //   }
  // });
}

const getData = () => {
  return _this.voInfo
}

const update = (cb) => {
  _this.voInfo.update((err, values) => {
    if (err) {
      _this.$Message.info(err.message)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderContactsInfo = () => {
  return (
      <DetailInfo 
          dataFormId="cust-ContactsInfo_Enterprise"
          dataReady={dataReady}
          formReady={formReady}
          disabledContainer={true}
          reading={props.param.readOnly}
          contextPath={props.contextPath}
          params={{id:props.param.id, custId:_this.id,isAdd:props.param.isAdd}}
      />
  )
}
defineExpose({
  getData,
  // 暴露方法供父组件调用
  addSave,  
  beforevalidate
})
</script>
<style lang='less'>

</style>
