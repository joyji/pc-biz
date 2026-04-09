<template>
  <component :is='_renderaddEnterpriseInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,InputSearch} from "@amix/components"
import {cache} from '@amix/tools';

import {getPermissions} from "@/lib/permissions";


let _this  = getCurrentInstance().proxy

const props = defineProps(["param","readOnly"])
_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('custType','CUST_INFO_COMPANY')
}

let userLis = []
let orgdict = []

// 选中的用户名
const selectedUserName = ref('');

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  if (props.param.custName) {
      _this.voInfo.setValue('custName',props.param.custName)
  }

  // _this.voInfo.setItemOnChange('custName', (value) => getCustInfoFromQCC(value));
  _this.voInfo.setItemOnChange('custCertificateType', (value) => initcustCertificateNovalidate(value));
  _this.voInfo.setItemOnChange('ownId', (value) => initOwnId(value));

  _this.voInfo.addValidate("checkCustCertificateNo", (value, object) => {
    return new Promise((resolve, reject) => {
      if (_this.voInfo.getValue("custCertificateType") === 'document_type16') {
          if (value &&  value.length == 18 && /^[A-Z0-9]+$/.test(value)) {
            resolve({ passed: true });
          } else {
            resolve({
              passed: false,
              message: "请输入正确18位统一社会信用代码(大写英文加数字)",
            });
          }
      } else if (_this.voInfo.getValue("custCertificateType") === 'document_type15') {
        if (value &&  value.length >= 50 || !/^[A-Za-z0-9]+$/.test(value)) {
            resolve({
              passed: false,
              message: "其他证件编号不得超过50位且不能包含特殊字符",
            });
          } else {
            resolve({ passed: true });
          }
      }
    });
  });
  /*
  _this.voInfo.setItemTemplate('custName',(text)=>{
    return <InputSelect 
    isExcuteChangeEvent={false}
    value={text} 
    onChange={(value)=>{
      _this.voInfo.setValue('custName',value)
    }}
    getRemoteData={getRemoteData}
    onSelect={(record)=>{
    _this.voInfo.setValue('custName',record.name)
    _this.voInfo.setValue('custCertificateNo',record.creditCode)

    }}
    />
  })*/
  _this.voInfo.setItemTemplate('custName',(text)=>{
    selectedUserName.value=text;
    return <InputSearch
      v-model={[selectedUserName.value, 'modelValue']}     // 双向绑定
      onBlur={(value)=>{
        _this.voInfo.setValue('custName',value);
      }}
      getRemote={getRemoteData}                            // 远程数据获取函数
      displayField={"name"}                                // 显示字段
      delay={200}                                     // 搜索延迟
      onSelect={(record)=>{                                // 选中事件
        _this.voInfo.setValue('custName',record.name)
        _this.voInfo.setValue('custCertificateNo',record.creditCode)
      }}      
    />
  })
  const roles = _this.$cache.getUser().roles;
  let flag = false
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0205') flag = true
    })
  }
  if (flag) {
    _this.voInfo.invoke('getUserList').then((data) => {
      console.log(data)
      if (data) {
        userLis = data
        let ownIdDict = []
        data.forEach((item, index, array) => {
          ownIdDict.push({
            code:item.id,
            name:item.name,
          })
        })
        _this.voInfo.setItemDict('ownId', ownIdDict)
      }
    })
  } else {
   
    let ownIdDict = [{
      code:cache.getUser().id,
      name:cache.getUser().name
    }]
    _this.voInfo.setItemDict('ownId', ownIdDict)
    _this.voInfo.setValue('ownId',cache.getUser().id)
    _this.voInfo.invoke('getOrg', {orgId:cache.getUser().orgId}).then((data)=>{
        // const a = data.data.fullName.split('/')
        // const orgName =a[a.length-2]+'/'+a[a.length-1]
        orgdict.push({
        code:cache.getUser().orgId,
        name:data.data.fullName
        })
        _this.voInfo.setValueReadonly('ownId',true)
      _this.voInfo.setValue('orgId',cache.getUser().orgId)
      _this.voInfo.setItemDict('orgId', orgdict)
    })
    
  
  }
};
const getRemoteData = (value) =>{
  return new Promise((resolve,reject)=>{
    _this.$rest.post('/qcc/getQccInfoByApiCode886',{
      custName:value,
      dictCode:'050503'
    },undefined,'cust').then(res=>{
      if(res.code==='00000000'){
        resolve(res.data)
      }
    })
  })
}
const initOwnId = (value) => {
  const roles = _this.$cache.getUser().roles;
  let flag = false
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0205') flag = true
    })
  }
  userLis.forEach(function(item, index, array) {
    if (item.id == value) {
      _this.voInfo.invoke('getOrg', {orgId:item.orgId}).then((data) => {
        orgdict = []
      //  const a  = data.data.fullName.split('/')
      //  const orgName = a[a.length-2] +'/'+a[a.length-1]
        if(flag){
          orgdict.push({
          code:item.orgId,
          name:data.data.fullName
        })
        }else{
            orgdict.push({
          code:item.orgId,
          name:data.data.name
        })
        }
        
        _this.voInfo.setItemDict('orgId', orgdict)
        _this.voInfo.setValue('orgId',item.orgId)
      })
    }
  })
}

const initcustCertificateNovalidate = (value) =>{
  // console.log(_this.voInfo.getData())
  // if (value === 'document_type16') {
  //   _this.voInfo.setItemRequired("custCertificateNo",true);
  // } else {
  //   _this.voInfo.setItemRequired("custCertificateNo",false);
  // }
}


//调用企查查获886取客户信息
const getCustInfoFromQCC = (value) =>{
  _this.voInfo.invoke('getQccInfoByApiCode',{custname:value}).then((data) => {
    console.log(data)
  })
}

const saveaddEnterpriseInfo = (cb) => {
_this.voInfo.validate(error=>{
    if(!error){
      _this.$rest.get(`/custInfo/checkBlackGrey/${_this.voInfo.getValue('custName')}/${_this.voInfo.getValue('custCertificateNo')}`).then(res =>{
        if(res.data){
           const type =res.data;
           let msg = '';
           if(type.includes('BlackList') && type.includes('GreyList')){
              msg = '该客户属于公司【黑名单】+【灰名单】，如需对该客户进行业务操作，可在黑名单管理、灰名单管理中申请移出。'
           }else if (type.includes('BlackList')){
              msg = '该客户属于公司【黑名单】，如需对该客户进行业务操作，可在黑名单管理中申请移出。'
           }else if(type.includes('GreyList')){
              msg = '该客户属于公司【灰名单】，如需对该客户进行业务操作，可在灰名单管理中申请移出。'
           }
          _this.$Modal.warning({
            title:msg,
            onOk:()=>{
              //唯一性校验
              _this.$rest.get(`/custInfo/checkOnly/${_this.voInfo.getValue('custName')}/${_this.voInfo.getValue('custCertificateNo')}/{''}`,undefined,undefined,'cust').then(res => {
                if (res && res.code == '00009999') {
                  let content = res.msg;
                  if (content.indexOf('进行相关权限申请') > 0) {
                    _this.$Modal.confirm({
                      title: '确认',
                      content: content,
                      onOk: () => {
                        props.param.closeModel();
                        if(getPermissions('B7')){
                          turnOverAllowHold()
                        }
                      }
                    })
                  } else {
                    _this.$Message.error(res.msg)
                    return;
                  }
                } else{
                  _this.$rest.post('/cust/addEnterPrise',{
                    custName:_this.voInfo.getValue("custName"),
                    custType:_this.voInfo.getValue("custType"),
                    custCertificateType:_this.voInfo.getValue("custCertificateType"),
                    custCertificateNo:_this.voInfo.getValue("custCertificateNo"),
                    ownId:_this.voInfo.getValue("ownId"),
                    orgId:_this.voInfo.getValue("orgId")  //  用户可能更换部门、但CRM此值必输
                  },undefined,'cust').then((res) => {
                    if (res) {
                      res = {
                        ...res,
                        custName: _this.voInfo.getValue("custName"),
                      }
                      cb && cb(res,false)
                    }else{
                      _this.$Message.error(langData.base.appframe.common.saveFailed)
                    }
                  }).catch((res) => {
                    _this.$Message.error(res.message)
                  })
                }
              }).catch(error => {
                _this.$Message.error(error)
                console.log(error)
                return;
              })
            }
          })
    }else{//唯一性校验
        _this.$rest.get(`/custInfo/checkOnly/${_this.voInfo.getValue('custName')}/${_this.voInfo.getValue('custCertificateNo')}/{''}`,undefined,undefined,'cust').then(res => {
        if (res && res.code == '00009999') {
          let content = res.msg;
          if (content.indexOf('进行相关权限申请') > 0) {
            _this.$Modal.confirm({
              title: '确认',
              content: content,
              onOk: () => {
                props.param.closeModel();
                if(getPermissions('B7')){
                  turnOverAllowHold()
                }
              }
            })
          } else {
            _this.$Message.error(res.msg)
            return;
          }
        } else{
          // _this.voInfo.validate(error=>{     
          //   if(!error){
              _this.$rest.post('/cust/addEnterPrise',{
                custName:_this.voInfo.getValue("custName"),
                custType:_this.voInfo.getValue("custType"),
                custCertificateType:_this.voInfo.getValue("custCertificateType"),
                custCertificateNo:_this.voInfo.getValue("custCertificateNo"),
                ownId:_this.voInfo.getValue("ownId"),
                orgId:_this.voInfo.getValue("orgId")  //  用户可能更换部门、但CRM此值必输
            },undefined,'cust').then((res) => {
              if (res) {
                res = { 
                  ...res,
                  custName: _this.voInfo.getValue("custName"),
                }
                cb && cb(res,false) 
              }else{
                _this.$Message.error(langData.base.appframe.common.saveFailed)
              }
            }).catch((res) => {
                _this.$Message.error(res.message)
            })
          //   } 
          // })
        }
      }).catch(error => {
        _this.$Message.error(error)
        console.log(error)
        return;
      })
    }
  })
    }
})

  //黑灰名单校验
  
}
const getVoInfo = () => {
  return _this.voInfo
}
const turnOverAllowHold = () => {
  _this.$rest.get(`/cust/permission/startEntPermissionApply`,undefined,undefined,'cust').then((res) => {
    _this.$flexTabs.open('权限申请','Cust/CustomerMana/Permission/CustPermissionApply',{
      record:res.record,
      custType:'company',
      custName:_this.voInfo.getValue('custName'),
      custCertificateType:_this.voInfo.getValue('custCertificateType'),
      custCertificateNo:_this.voInfo.getValue('custCertificateNo')
    })
  }).catch(e=>{
    _this.$Message.error(e.message || '发起失败');
  })
}
const _renderaddEnterpriseInfo = () => {
  return (
      <DetailInfo
          dataFormId="cust-enterprise_add"
          dataReady={dataReady}
          contextPath={'cust'}
          disabledContainer={true}
          formReady={formReady}
          params={{id: _this.roId}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveaddEnterpriseInfo,
  getVoInfo,

})
</script>
<style lang='less'>

</style>
