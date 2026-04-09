<template>
  <component :is='_renderContactsInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

import {validateIDCard,desensitizationName,desensitizationNo} from '@/utils/functions'
import {onUnmounted} from "vue";


let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
  param : Object,
  contextPath:String
})
insThis.id = null;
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
  insThis.voInfo = voInfo
  
   insThis.voInfo.addValidate("checkCustCertificateNo", (value, object) => {
    return new Promise((resolve, reject) => {
      if(!value){
        resolve({ passed: true });
      } else if (insThis.voInfo.getValue("idType") === 'document_type1' ) {
        if (validateIDCard(value)) {
              resolve({ passed: true });
        } else {
            resolve({
                passed: false,
                message: "请输入18位正确的公民身份证号码",
              });
        }
      } else if (insThis.voInfo.getValue("idType") === 'document_type.6') {
        if (value &&  value.length > 12) {
          resolve({
            passed: false,
            message: "护照号码不得超过12位",
          });
        } else {
          resolve({ passed: true });
        }
      } else if (insThis.voInfo.getValue("idType") === 'document_type7') {
        if (value && value.length === 9 && (value.substr(0,1) === 'H' || value.substr(0,1) ==='M')
            && /^[0-9]*$/.test(value.substr(2, 7)) && (/^[0-9]*$/.test(value.substr(1, 1)) || value.substr(1, 1) === 'A')) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "必须为9位，HA/MA/H/M开头，后面数字",
          });
        }
      } else if (insThis.voInfo.getValue("idType") === 'document_type8') {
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
  insThis.voInfo = voInfo
  state.name =insThis.voInfo.getValue('name')
  state.idNo =insThis.voInfo.getValue('idNo')
  state.mobilePhone =insThis.voInfo.getValue('mobilePhone')
  if(props.param.isAdd === 'Y'){
    insThis.voInfo.setValue("custId", props.param.custId)
  }

  insThis.voInfo.setItemOnChange('idNo', (value) => idNoOnchange(value));
  insThis.voInfo.setItemOnChange('position', (value) => positionOnchange(value));
  insThis.voInfo.setItemOnChange('isRepayContacts', (value) => isRepayContactsOnchange(value));
  insThis.voInfo.setItemOnChange('isRecipient', (value) => isRecipientOnchange(value));

  positionOnchange(insThis.voInfo.getValue("position"))
  if(!props.param.readOnly){
    
  insThis.voInfo.setItemSuffix('name', () => {
    return (
        <DataTablePicker
            dataFormId="cust-custInd_Picker_1"
            pageSize={10}
            contextPath="cust"
            title = '请选择联系人'
            dataReady={dataReady1}
            onOk={(e, row) => {
              row && insThis.voInfo.setData({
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
      insThis.voInfo.invoke('getUser', {userId:props.param.ownId}).then((data) => {
      if (data) {
        let ownIdDict = []
        ownIdDict.push({
          code:props.param.ownId,
          name:data.data.name
        })
        insThis.voInfo.setItemDict('ownid', ownIdDict)
        insThis.voInfo.setValue("ownid",props.param.ownId);

      }
    })
    } else {
      insThis.voInfo.invoke('getUser', {userId:_this.$cache.getUser().id}).then((data) => {
      if (data) {
        let ownIdDict = []
        ownIdDict.push({
          code:_this.$cache.getUser().id,
          name:data.data.name
        })
        insThis.voInfo.setItemDict('ownid', ownIdDict)
        insThis.voInfo.setValue("ownid",_this.$cache.getUser().id);

      }
    })
    }
  }
}

const isRecipientOnchange = (value) => {
  if (value === 'Y') {
    insThis.voInfo.setItemRequired("mobilePhone",true);
    // insThis.voInfo.setItemRequired("email",true);
    insThis.voInfo.setItemRequired("deliveryAddress",true);
  } else {
    insThis.voInfo.setItemRequired("mobilePhone",false);
    insThis.voInfo.setItemRequired("email",false);
    insThis.voInfo.setItemRequired("deliveryAddress",false);
  }
}

const positionOnchange = (value) => {
  if (value === '3') {
    insThis.voInfo.setItemRequired("mobilePhone",true);
    if (!props.param.readOnly) insThis.voInfo.setValue("isMiniprogramAllowed",'Y');
  } else {
    insThis.voInfo.setItemRequired("mobilePhone",false);
  }
  if (value === '1' || value === '4') {
    insThis.voInfo.setItemRequired("idType",true);
    insThis.voInfo.setItemRequired("idNo",true);
  } else {
    insThis.voInfo.setItemRequired("idType",false);
    insThis.voInfo.setItemRequired("idNo",false);
  }
  if (value === '7') {
    insThis.voInfo.setItemVisible('positionOther', true);
    insThis.voInfo.setItemRequired("positionOther",true);
  } else {
    insThis.voInfo.setItemVisible('positionOther', false);
    insThis.voInfo.setItemRequired("positionOther",false);
  }
}

const isRepayContactsOnchange = (value) => {
  if (value === 'Y') {
    insThis.voInfo.setItemRequired("mobilePhone",true);
  } else {
    insThis.voInfo.setItemRequired("mobilePhone",false);
  }
}

const idNoOnchange = (value) => {
  if (!props.param.readOnly && value && value.length === 18) {
    if (value.substr(16,1)%2 === 0) {
      insThis.voInfo.setValue('gender', '2')
    } else {
      insThis.voInfo.setValue('gender', '1')
    }
    
    if(insThis.voInfo.getValue('idNo')){
    insThis.voInfo.setValue('birthday', value.substr(6,4)+ "-"+value.substr(10,2)+"-"+value.substr(12,2))

    }
  }
}
const addSave =(cb)=>{
  
  if(!insThis.voInfo.getValue('idNo') &&  insThis.voInfo.getValue('name') && insThis.voInfo.getValue('mobilePhone') 
    && (insThis.voInfo.getValue('name') !== state.name || insThis.voInfo.getValue('mobilePhone') !== state.mobilePhone)){
    //证件号为空 并且 姓名和手机号 不为空 并且发生任意修改调用二要素接口
     _this.$rest.post(`/alibaba/checkTwoElementsVerification`, {
          name:insThis.voInfo.getValue('name'),
          inputNumber:insThis.voInfo.getValue('mobilePhone'),
          dictCode:'050513'
     },undefined,'cust').then(res =>{
      if(res && '00000000' === res.code && res.data && JSON.parse(res.data).isConsistent === '1'){
          insThis.voInfo.setValue('resultTwo','Ckecked')
          save(cb)
      }else{
        //检验不通过或调用接口失败 -> 校验未通过
      
         _this.$Modal.confirm({
              title: '确认',
                content: '该客户姓名及手机号二要素验证不通过，是否继续保存？',
                onOk: () => {
                    insThis.voInfo.setValue('resultTwo','NoCkeck')
                    save(cb)
                },
                onCancel: () => { },
            })
      }
     })
  
  }else if(insThis.voInfo.getValue('name') && insThis.voInfo.getValue('idNo') && insThis.voInfo.getValue('mobilePhone') && 
    (insThis.voInfo.getValue('name') !== state.name || insThis.voInfo.getValue('idNo') !== state.idNo 
    || insThis.voInfo.getValue('mobilePhone') !== state.mobilePhone)){
    //姓名 证件号 手机 不为空并且发生任意修改 调用三要素接口
     _this.$rest.post(`/alibaba/checkThreeElementsVerification`, 
                  {
                    name:insThis.voInfo.getValue('name'),
                    inputNumber:insThis.voInfo.getValue('mobilePhone'),
                    certCode:insThis.voInfo.getValue('idNo'),
                    dictCode:'050513'
                  },undefined,'cust').then(res => {
                    let twoCheckFlag = false ;
                    let threeCheckFlag = false ;
                    let msg = ''
                    //三要素校验通过
                    if(res && res.data && '00000000' === res.code && JSON.parse(res.data).isConsistent === '1'){
                          threeCheckFlag = true
                          insThis.voInfo.setValue('resultTwo','Ckecked')
                          insThis.voInfo.setValue('resultThree','Ckecked')
                          save(cb)
                    }else{
                      //若本次修改字段含“姓名/手机号”字段，则继续调用二要素验证接口
                        if(state.name !== insThis.voInfo.getValue('name') || state.mobilePhone !== insThis.voInfo.getValue('mobilePhone')){
                            _this.$rest.post(`/alibaba/checkTwoElementsVerification`, {
                            name:insThis.voInfo.getValue('name'),
                            inputNumber:insThis.voInfo.getValue('mobilePhone'),
                            dictCode:'050513'
                            },undefined,'cust').then(res =>{
                              if(res && res.data && '00000000' === res.code && JSON.parse(res.data).isConsistent === '1'){
                                insThis.voInfo.setValue('resultTwo','Ckecked')
                                insThis.voInfo.setValue('resultThree','NoCkeck')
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
                          insThis.voInfo.setValue('resultTwo','NoCkeck')
                          insThis.voInfo.setValue('resultThree','NoCkeck')
                          save(cb)
                        }
                    }
                  })
  }else{
    //保存
    insThis.voInfo.setValue('resultTwo','NoCkeck')
    insThis.voInfo.setValue('resultThree','NoCkeck')
    save(cb)
  }
}
const save = (cb) => {
  nextTick(()=>{
  insThis.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.warn(err.message)
    }
    cb(err, values)
  })
  })
}

const getData = () => {
  return insThis.voInfo
}

const update = (cb) => {
  insThis.voInfo.update((err, values) => {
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
          dataFormId="cust-ContactsInfo_Individual"
          dataReady={dataReady}
          formReady={formReady}
          disabledContainer={true}
          reading={props.param.readOnly}
          contextPath={props.contextPath}
          params={{id:props.param.id, custId:insThis.id,isAdd:props.param.isAdd}}
      />
  )
}
defineExpose({
  getData,
  // 暴露方法供父组件调用
  addSave
})
</script>
<style lang='less'>

</style>
