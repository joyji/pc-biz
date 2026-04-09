<template>
  <component :is='_renderaddEnterpriseInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"
import {cache} from '@amix/tools';

import {validateIDCard} from '@/utils/functions'
import {getPermissions} from "@/lib/permissions";

let _this  = getCurrentInstance().proxy
const props = defineProps(["param","readOnly"])


_this.roId = props.id

let userLis = []
let orgdict = []
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if (props.param.custName) {
    _this.voInfo.setValue('custName',props.param.custName)
  }
  _this.voInfo.setValue('custType','CUST_INFO_PERSON')
  _this.voInfo.setItemOnChange('ownId', (value) => initOwnId(value));

  const roles = _this.$cache.getUser().roles;
  let flag = false
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0205') flag = true
    })
  }
  if (flag) {
    _this.voInfo.invoke('getUserList').then((data) => {
      _this.voInfo.setItemRequired('ownId',true)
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
    _this.voInfo.setValueReadonly('orgId',true)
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

    // orgdict.push({
    //   code:cache.getUser().orgId,
    //   name:cache.getUser().orgName
    // })
    //  _this.voInfo.setValueReadonly('ownId',true)
    // _this.voInfo.setValue('orgId',cache.getUser().orgId)
    // _this.voInfo.setItemDict('orgId', orgdict)
  }
}

const initOwnId = (value) => {
  userLis.forEach(function(item, index, array) {
    if (item.id == value) {
      _this.voInfo.invoke('getOrg', {orgId:item.orgId}).then((data) => {
        orgdict = []
      //   const a  = data.data.fullName.split('/')
      //  const orgName = a[a.length-2] +'/'+a[a.length-1]
        orgdict.push({
          code:item.orgId,
          name:data.data.fullName
        })
        _this.voInfo.setItemDict('orgId', orgdict)
        _this.voInfo.setValue('orgId',item.orgId)
      })
    }
  })
}

const custCertificateTypeOnChange = (value)=> {
  nextTick(()=>{
    _this.voInfo.validateItem('custCertificateNo')

  })
}

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setItemOnChange('custName', (value) => getCustInfoFromQCC(value));
  _this.voInfo.setItemOnChange('custCertificateType', (value) => custCertificateTypeOnChange(value));

  _this.voInfo.addValidate("checkCustName", (value, object) => {
    return new Promise((resolve, reject) => {
      if (!/^[\u4E00-\u9FA5A-Za-z·]+$/.test(value)) {
        resolve({
          passed: false,
          message: "客户名称格式错误",
        });
      } else  if (value.endsWith('·')||value.startsWith('·')) {
        resolve({
          passed: false,
          message: "客户名称格式错误",
        });
      } else {
        resolve({ passed: true });
      }
    })
  })

  _this.voInfo.addValidate("checkCustCertificateNo", (value, object) => {
    return new Promise((resolve, reject) => {
      if (_this.voInfo.getValue("custCertificateType") === 'document_type1') {
              if (validateIDCard(value)) {
                    resolve({ passed: true });
              } else {
                  resolve({
                      passed: false,
                      message: "请输入18位正确的公民身份证号码",
                    });
              }
                
        // if (value && value.length === 18 && /^[0-9]*$/.test(value.substr(0,17))
        //     && (/^[0-9]*$/.test(value.substr(17,1)) || value.substr(17,1) === 'X' || value.substr(17,1) === 'x' )
        //     && value.substr(6,8) > 19010101 && value.substr(6,8) < 20991231) {
        //   resolve({ passed: true });
        // } else {
        //   resolve({
        //     passed: false,
        //     message: "请输入18位正确的公民身份证号码",
        //   });
        // }
      } else if (_this.voInfo.getValue("custCertificateType") === 'document_type.6') {
        if ((value &&  value.length > 12) || !/^[A-Za-z0-9]+$/.test(value)) {
          resolve({
            passed: false,
            message: "护照号码不正确",
          });
        } else {
          resolve({ passed: true });
        }
      } else if (_this.voInfo.getValue("custCertificateType") === 'document_type7') {
        if (value && value.length === 9 && (value.substr(0,1) === 'H' || value.substr(0,1) ==='M')
            && /^[0-9]*$/.test(value.substr(2, 7)) && (/^[0-9]*$/.test(value.substr(1, 1)) || value.substr(1, 1) === 'A')) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "必须为9位，HA/MA/H/M开头，后面数字",
          });
        }
      } else if (_this.voInfo.getValue("custCertificateType") === 'document_type8') {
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
};


const getCustInfoFromQCC = (value) =>{


}

const saveAddInfo = (cb) => {
   _this.voInfo.validate(error=>{
    if(!error){
      _this.$rest.get(`/custInfo/checkBlackGrey/${_this.voInfo.getValue('custName')}/${_this.voInfo.getValue('custCertificateNo')}`).then(res =>{
        if(res.data){
           const type =res.data;
           let msg = '';
           if(type.includes('BlackList') && type.includes('GreyList')){
              msg = '该客户属于【黑名单】+【灰名单】，如需对该客户进行业务操作，可在黑名单管理、灰名单管理中申请移出。'
           }else if (type.includes('BlackList')){
             msg = '该客户属于公司【黑名单】，如需对该客户进行业务操作，可在黑名单管理中申请移出。'
           }else if(type.includes('GreyList')){
             msg = '该客户属于公司【灰名单】，如需对该客户进行业务操作，可在灰名单管理中申请移出。'
           }
          _this.$Modal.warning({
            title:msg,
            onOk:()=>{
              _this.$rest.get(`/custInfo/checkIndividualOnly/${_this.voInfo.getValue('custName')}/${_this.voInfo.getValue('custCertificateNo')}`).then(res => {
                if (res && res.code == '00009999') {
                  let content = res.msg;
                  if (content.indexOf('进行相关权限申请') > 0) {
                    _this.$Modal.confirm({
                      title: '确认',
                      content: content,
                      onOk: () => {
                        props.param.closeModel();
                        if(getPermissions('B14')){
                          turnOverAllowHold()
                        }
                      }
                    })
                  } else {
                    _this.$Message.error(res.msg)
                    return;
                  }
                } else{
                  _this.$rest.post('/individualcust/addIndividual',{
                    custName:_this.voInfo.getValue("custName"),
                    custType:_this.voInfo.getValue("custType"),
                    custCertificateType:_this.voInfo.getValue("custCertificateType"),
                    custCertificateNo:_this.voInfo.getValue("custCertificateNo"),
                    ownId:_this.voInfo.getValue("ownId"),
                    orgId:_this.voInfo.getValue("orgId"),
                  }).then((res) => {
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
    }else{
        _this.$rest.get(`/custInfo/checkIndividualOnly/${_this.voInfo.getValue('custName')}/${_this.voInfo.getValue('custCertificateNo')}`).then(res => {
        if (res && res.code == '00009999') {
          let content = res.msg;
          if (content.indexOf('进行相关权限申请') > 0) {
            _this.$Modal.confirm({
              title: '确认',
              content: content,
              onOk: () => {
                props.param.closeModel();
                if(getPermissions('B14')){
                  turnOverAllowHold()
                }
              }
            })
          } else {
            _this.$Message.error(res.msg)
            return;
          }
        } else{
            _this.$rest.post('/individualcust/addIndividual',{
              custName:_this.voInfo.getValue("custName"),
              custType:_this.voInfo.getValue("custType"),
              custCertificateType:_this.voInfo.getValue("custCertificateType"),
              custCertificateNo:_this.voInfo.getValue("custCertificateNo"),
              ownId:_this.voInfo.getValue("ownId"),
              orgId:_this.voInfo.getValue("orgId"),
            }).then((res) => {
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
    }
   })
 
 
  
}
const turnOverAllowHold = () => {
  _this.$rest.get(`/cust/permission/startIniPermissionApply`).then((res) => {
    _this.$flexTabs.open('权限申请','Cust/CustomerMana/Permission/CustPermissionApply',{
      record:res.record,
      custType:'person',
      custName:_this.voInfo.getValue('custName'),
      custCertificateType:_this.voInfo.getValue('custCertificateType'),
      custCertificateNo:_this.voInfo.getValue('custCertificateNo')
    })
  }).catch(e=>{
    _this.$Message.error(e.message || '发起失败');
  })
}
const getVoInfo = () => {
  return _this.voInfo
}

const _renderaddEnterpriseInfo = () => {
  return (
      <DetailInfo
          dataFormId="cust-individual_add"
          dataReady={dataReady}
          formReady={formReady}
          disabledContainer={true}
          params={{id: _this.roId}}
          contextPath={'cust'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveAddInfo,
  getVoInfo,

})
</script>
<style lang='less'>

</style>
