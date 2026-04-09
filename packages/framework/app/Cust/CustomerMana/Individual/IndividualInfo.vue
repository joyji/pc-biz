<template>
  <component :is='_renderIndividual'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,Icon} from "@amix/components"

import BankAccountsList  from'../RelationPages/BankAccountsList.vue'
import ContactsList  from'../RelationPages/Individual/ContactsList.vue'
import EnterpriseRelated  from'../RelationPages/EnterpriseRelated.vue'
import QualsMaterials  from'../RelationPages/QualsMaterials.vue'
import CustomerChangeList from '../RelationPages/Individual/CustomerChangeList.vue'
import PhoneChangeProcessor from "./PhoneChangeProcessor.vue";
import {validateIDCard} from '@/utils/functions'
import { nextTick } from 'vue';


let _this  = getCurrentInstance().proxy
const props = defineProps({
  param : Object,
  refreshTable:Function
})

const linkStyle={display: 'flex',alignItems: 'center',height: '32px'};

const state = reactive({
  id: props.param.id,
  custName: '',
  custId: '',
  relationId: '',
  hasInit: false,
  dataStatus:'',
  custCertificateNo:'',
  cellphoneNo:''
})

_this.roId = props.id

const dataReady = (voinfo) => {
    _this.voinfo = voinfo
    state.custName = _this.voinfo.getValue("custName")
    state.custCertificateNo = _this.voinfo.getValue("custCertificateNo")
    state.cellphoneNo =_this.voinfo.getValue("cellphoneNo")

   _this.voinfo.addValidate("checkCustName", (value, object) => {
    return new Promise((resolve, reject) => {
      if (/^\d{1,}$/.test(value) || !/^[\u4E00-\u9FA5A-Za-z·]+$/.test(value)) {
        resolve({
          passed: false,
          message: "客户名称格式错误",
        });
      }else if (value.endsWith('·')||value.startsWith('·')) {
        resolve({
          passed: false,
          message: "客户名称格式错误",
        });
      } else {
        resolve({ passed: true });
      }
    })
  })

  _this.voinfo.addValidate("checkCustCertificateNo", (value, object) => {
    return new Promise((resolve, reject) => {
      if (_this.voinfo.getValue("custCertificateType") === 'document_type1') {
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
        //     message: "请输入18位公民身份证",
        //   });
        // }
      } else if (_this.voinfo.getValue("custCertificateType") === 'document_type.6') {
        if ((value &&  value.length > 12) || !/^[A-Za-z0-9]+$/.test(value)) {
          resolve({
            passed: false,
            message: "护照号码不正确",
          });
        } else {
          resolve({ passed: true });
        }
      } else if (_this.voinfo.getValue("custCertificateType") === 'document_type7') {
        if (value && value.length === 9 && (value.substr(0,1) === 'H' || value.substr(0,1) ==='M')
            && /^[0-9]*$/.test(value.substr(2, 7)) && (/^[0-9]*$/.test(value.substr(1, 1)) || value.substr(1, 1) === 'A')) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "必须为9位，HA/MA/H/M开头，后面数字",
          });
        }
      } else if (_this.voinfo.getValue("custCertificateType") === 'document_type8') {
        if (value && value.length !== 8 && !/^[0-9]*$/.test(value)) {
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

  _this.voinfo.setItemOnChange('custCategory', (value) => initByCustCategory(value));
  _this.voinfo.setItemOnChange('custCertificateNo', (value) => initByCustCertificateNo(value));
  _this.voinfo.setItemOnChange('marital', (value) => initByMarital(value));

  initByCustCategory(_this.voinfo.getValue("custCategory"));
  initByCustCertificateNo(_this.voinfo.getValue("custCertificateNo"));
  initByMarital(_this.voinfo.getValue("marital"));

  if (!props.param.readOnly) {
    _this.voinfo.setItemNotes('idValidDate', () => {
      return  <a style={linkStyle} onClick= {initIdValidDate}>长期有效</a>
    });
  }
  //批量处理字段label 加后缀，调整样式。
  let styleObj={fontSize:"22px",color:'blue',marginLeft:'4px'};
  let arr=['custName','gender','custCertificateType','custCertificateNo','birthday','householdAddress','marital','spouseName',
  'spouseCertType','spouseCertNo','spouseMoblie','spouseWorkUnit','cellphoneNo','education','degree','custCode'];

  arr.forEach((item)=>{
    _this.voinfo.setItemLabelSuffix(item,<Icon type='jy-zheng' style={styleObj}></Icon>)
  })

  initBusinessEntCustType();
  initOrg()
  const roles= _this.$cache.getUser().roles;
  let flag = false
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0205' ) flag = true
    })
  }
  if (!props.param.readOnly) {
    _this.voinfo.invoke('checkCustomerContract', _this.voinfo.getData()).then(response => {
      if (response) {
        _this.voinfo.setValueReadonly('cellphoneNo',true)
        if(!flag){
          _this.voinfo.setItemNotes('cellphoneNo', () => {
            return (
                <a style={linkStyle} onClick={modifyPhone}>手机号变更</a>
            )
          })
        }
      }
    })
  }
}


const initOrg = () => {
  _this.voinfo.invoke('initOrg', _this.voinfo.getData()).then(response => {
    console.log(response);
    if (response) {
      _this.voinfo.setValue('orgIdVirName', response)
    }
  })
}
const initByMarital = (value) => {
  if ('Married' === value) {
    _this.voinfo.setItemVisible('spouseName', true);
    // _this.voinfo.setItemRequired('spouseName', true);
    _this.voinfo.setItemVisible('spouseCertType', true);
    // _this.voinfo.setItemRequired('spouseCertType', true);
    _this.voinfo.setItemVisible('spouseCertNo', true);
    // _this.voinfo.setItemRequired('spouseCertNo', true);
    _this.voinfo.setItemVisible('spouseWorkUnit', true);
    // _this.voinfo.setItemRequired('spouseWorkUnit', true);
    _this.voinfo.setItemVisible('spouseMoblie', true);

    _this.voinfo.addValidate("checkSpouseCertNo", (value, object) => {
      return new Promise((resolve, reject) => {
        if (value === null  ||  value === undefined || value === ''){
          resolve({ passed: true });
        }
        if (_this.voinfo.getValue("spouseCertType") === 'document_type1') {
          if (validateIDCard(value)) {
                    resolve({ passed: true });
              } else {
                  resolve({
                      passed: false,
                      message: "请输入18位正确的公民身份证号码",
                    });
              }
        } else if (_this.voinfo.getValue("spouseCertType") === 'document_type.6') {
          if ((value &&  value.length > 12) || !/^[A-Za-z0-9]+$/.test(value)) {
            resolve({
              passed: false,
              message: "护照号码不正确",
            });
          } else {
            resolve({ passed: true });
          }
        } else if (_this.voinfo.getValue("spouseCertType") === 'document_type7') {
          if (value && value.length === 9 && (value.substr(0,1) === 'H' || value.substr(0,1) ==='M')
              && /^[0-9]*$/.test(value.substr(2, 7)) && (/^[0-9]*$/.test(value.substr(1, 1)) || value.substr(1, 1) === 'A')) {
            resolve({ passed: true });
          } else {
            resolve({
              passed: false,
              message: "必须为9位，HA/MA/H/M开头，后面数字",
            });
          }
        } else if (_this.voinfo.getValue("spouseCertType") === 'document_type8') {
          if (value && value.length !== 8 && !/^[0-9]*$/.test(value)) {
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
    _this.voinfo.addValidate("checkSpouseName", (value, object) => {
      return new Promise((resolve, reject) => {
        if (/^\d{1,}$/.test(value) || !/^[\u4E00-\u9FA5A-Za-z0-9.]+$/.test(value)) {
          resolve({
            passed: false,
            message: "配偶姓名格式错误",
          });
        } else {
          resolve({ passed: true });
        }
      })
    })
  } else {
    _this.voinfo.setItemVisible('spouseName', false);
    _this.voinfo.setItemRequired('spouseName', false);
    _this.voinfo.setItemVisible('spouseCertType', false);
    _this.voinfo.setItemRequired('spouseCertType', false);
    _this.voinfo.setItemVisible('spouseCertNo', false);
    _this.voinfo.setItemRequired('spouseCertNo', false);
    _this.voinfo.setItemVisible('spouseWorkUnit', false);
    _this.voinfo.setItemRequired('spouseWorkUnit', false);
    _this.voinfo.setItemVisible('spouseMoblie', false);

    _this.voinfo.addValidate("checkSpouseCertNo", (value, object) => {
      return new Promise((resolve, reject) => {
        resolve({ passed: true });
      })
    })
    _this.voinfo.addValidate("checkSpouseName", (value, object) => {
      return new Promise((resolve, reject) => {
        resolve({ passed: true });
      })
    })
  }
}

const initIdValidDate = () => {
  _this.voinfo.setValue('idValidDate','2099-12-31')
}

const initByCustCertificateNo = (value) => {
  if (!props.param.readOnly && value && value.length === 18) {
    if (value.substr(16,1)%2 === 0) {
      _this.voinfo.setValue('gender', '2')
    } else {
      _this.voinfo.setValue('gender', '1')
    }
    if(!_this.voinfo.getValue('birthday')){
      _this.voinfo.setValue('birthday', value.substr(6,4)+ "-"+value.substr(10,2)+"-"+value.substr(12,2))
    }
  }
}

const initByCustCategory =  (value) => {
  if(value && value.indexOf('cust_type.other') !== -1) {  //  其他
    _this.voinfo.setItemVisible('custTypeRemarks', true);
    _this.voinfo.setItemRequired('custTypeRemarks', true);
  } else {
    _this.voinfo.setItemVisible('custTypeRemarks', false);
    _this.voinfo.setItemRequired('custTypeRemarks', false);
  }
  if((value && value.indexOf('cust_type.assuror')!==-1) || (value && value.indexOf('cust_type.guarantor') !==-1)){
    _this.voinfo.setItemRequired('deliveryAddressDetail', true);
  }else{
    _this.voinfo.setItemRequired('deliveryAddressDetail', false);
  }
}

const initBusinessEntCustType = () => {
  
  const businessCustType = _this.voinfo.getValue("businessCustType");
  let custCategory = _this.voinfo.getDictItems('custCategory')
  if(businessCustType){
    _this.voinfo.setItemTemplate('custCategory',(text,record)=>{
      return (
          <CheckBox optionDisabled={businessCustType.split(',')} options = {custCategory} value={text}></CheckBox>
      )
    })
  }
}

const formReady = (voinfo) =>{
  _this.voinfo=voinfo
  _this.voinfo.setValue('custCode', state.custId)

  if (props.param.customerChangeKey) {
    props.param.customerChangeKey.forEach(item => {
      _this.voinfo.setItemClass(item,'ro-item-warn')
      // _this.voinfo.setItemTemplate(item,(text)=>{
      //   if(text) {
      //     return <Input disabled="true" style={{color: "red", fontSize: "16px"}} value={text}/>
      //   } else {
      //     return <div></div>
      //   }
      // })
    })
  }

  _this.voinfo.hiddenItemLabel('bankAccountsInfo',true)
  _this.voinfo.hiddenItemLabel('contactsInfo',true)
  _this.voinfo.hiddenItemLabel('enterpriseRelated',true)
  _this.voinfo.hiddenItemLabel('qualsMaterials',true)
  _this.voinfo.hiddenItemLabel('hisRecord',true)

  /*银行账户信息 */
  _this.voinfo.setGroupTemplate("0002", () => {
    return <BankAccountsList param= {{custId:state.relationId,id:props.param.id,readOnly:props.param.readOnly,custName:_this.voinfo.getValue('custName')}}/>
  });
  /* 联系人信息*/
  _this.voinfo.setGroupTemplate("0003", () => {
    return <ContactsList param= {{customerChangeListRefresh:customerChangeListRefresh,custId:state.relationId,readOnly:props.param.readOnly,customerType:'ind',ownId:_this.voinfo.getValue('userCode')}}/>
  });
  /*关联企业 */
  _this.voinfo.setGroupTemplate("0004", () => {
    return <EnterpriseRelated param= { props.param}/>
  });
  /*资质文件 */
  _this.voinfo.setGroupTemplate("0007", () => {
    return <QualsMaterials param= {{id:props.param.id,customerType:'ind',readOnly:props.param.readOnly,custName:_this.voinfo.getValue('custName')}}/>
  });
  /*历史记录 */
  _this.voinfo.setGroupTemplate('0008',() => {
    return <CustomerChangeList  ref={instance => _this.customerChangeList = instance} param= {props.param}/>
  })
   _this.voinfo.setItemTemplate('birthday',(text)=>{
      return <DatePicker value = {text} disabledDate={disabledDate} disabled ={state.readOnly}/>
    })
}

const customerChangeListRefresh = () => {
  _this.customerChangeList.tableRefresh();
}

const disabledDate = (current) => {
  return current && current > dayjs().endOf("day").subtract(0, "day");
};
const modifyPhone = () => {
  _this.$openLoading()
    _this.voinfo.invoke('startPhoneChangeFlow', _this.voinfo.getData())
        .then(res => {
  _this.$closeLoading()
            // Cust/CustomerMana/Individual/PhoneChangeProcessor
            _this.$flexTabs.open('手机号变更流程', 'Cust/CustomerMana/Individual/PhoneChangeProcessor', {
                record: {taskId: res.taskId},
                preId: _this.$param().__id
            });
        })
        .catch(err => {
  _this.$closeLoading()
            _this.$Message.error(err)
        })
}

const save = (cb) => {

  _this.voinfo.validate(error =>{
    if(_this.voinfo.getValue('custCertificateType') !== 'document_type1'){
      saveCustData()
    }else{
      if(!error){
          if(state.custName !== _this.voinfo.getValue('custName') || state.custCertificateNo !== _this.voinfo.getValue('custCertificateNo') || state.cellphoneNo !== _this.voinfo.getValue('cellphoneNo')){
        if(!_this.voinfo.getValue('custCertificateNo') && _this.voinfo.getValue('custName') && _this.voinfo.getValue('cellphoneNo')
          && (state.custName !== _this.voinfo.getValue('custName') || state.cellphoneNo !== _this.voinfo.getValue('cellphoneNo'))
        ){
          //二要素
          _this.$rest.post(`/alibaba/checkTwoElementsVerification`, 
                {
                  name:_this.voinfo.getValue('custName'),
                  inputNumber:_this.voinfo.getValue('cellphoneNo'),
                  dictCode:'050513'
                },undefined,'cust')
                  .then(res => {
                    if (res && res.code === '00000000') {
                      if(res.data && JSON.parse(res.data).isConsistent === '1'){
                        _this.voinfo.setValue('TwoElementCheckResult','Ckecked')
                        saveCustData()
                      }else{
                        _this.$Modal.confirm({
                           title: '确认',
                            content: '该客户姓名及手机号二要素验证不通过，是否继续保存？',
                            onOk: () => {
                                _this.voinfo.setValue('TwoElementCheckResult','NoCkeck')
                                 saveCustData()

                            },
                            onCancel: () => { },
                        })
                      }
                    } else {
                        _this.$Message.error('二要素接口：'+res.msg) // 请求失败提示
                    }
                  })
        } else if (_this.voinfo.getValue('custCertificateNo') && _this.voinfo.getValue('custName') && _this.voinfo.getValue('cellphoneNo')
         && (state.custName !== _this.voinfo.getValue('custName') || state.custCertificateNo !== _this.voinfo.getValue('custCertificateNo') || state.cellphoneNo !== _this.voinfo.getValue('cellphoneNo'))
        ){
             let twoCheckFlag = false ;
            let threeCheckFlag = false ;
            let msg = '';
            //三要素
            _this.$rest.post(`/alibaba/checkThreeElementsVerification`, 
                {
                  name:_this.voinfo.getValue('custName'),
                  inputNumber:_this.voinfo.getValue('cellphoneNo'),
                  certCode:_this.voinfo.getValue('custCertificateNo'),
                  dictCode:'050513'
                },undefined,'cust')
                  .then(res => {
                    if (res && res.code === '00000000') {
                      threeCheckFlag = true 
                      if(res.data && JSON.parse(res.data).isConsistent === '1'){
                      _this.voinfo.setValue('ThreeElementCheckResult','Ckecked')
                       _this.voinfo.setValue('TwoElementCheckResult','Ckecked')
                       saveCustData()


                      }else{
                          //   _this.$Modal.confirm({
                          //  title: '确认',
                          //   content: '该客户姓名/身份证/手机号验证不通过，是否继续保存？',
                            // onOk: () => {
                                //更新二，三要素结果为未验证
                        _this.voinfo.setValue('ThreeElementCheckResult','NoCkeck')
                        //若本次修改字段含“姓名/手机号”字段，则调用二要素验证接口
                        if(_this.voinfo.getValue('custName') != state.custName || _this.voinfo.getValue('cellphoneNo') != state.cellphoneNo){
                             //二要素
                              _this.$rest.post(`/alibaba/checkTwoElementsVerification`, 
                                    {
                                      name:_this.voinfo.getValue('custName'),
                                      inputNumber:_this.voinfo.getValue('cellphoneNo'),
                                      dictCode:'050513'
                                    },undefined,'cust')
                                      .then(res => {
                                        if (res && res.data) {
                                          if(res.data.isConsistent === '1'){
                                            twoCheckFlag = true 
                                            _this.voinfo.setValue('TwoElementCheckResult','Ckecked')
                                          }else{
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
                                                    _this.voinfo.setValue('TwoElementCheckResult','NoCkeck')
                                                     saveCustData()

                                                },
                                                onCancel: () => { },
                                            })
                                          }
                                        } else {
                                            _this.$Message.error('二要素接口：'+res.msg) // 请求失败提示
                                        }
                                      })
                        }else{
                              saveCustData()
                        }
                          //   }
                          // })  
                      }
                    } else {
                        _this.$Message.error('三要素接口：'+res.msg) // 请求失败提示
                    }
                  })
        }else{
             saveCustData()

        }
      }else{
         saveCustData()
      }
      }else{
        _this.$Message.error("信息录入不完整或录入错误，请确认。");
      }
  }
  })
  
}
const saveCustData =()=>{
  //保存
  _this.voinfo.invoke('checkMaterials', _this.voinfo.getData()).then((res) =>{
    if(res){
      _this.$Message.error("请上传资质文件:"+res)
    }else{
      _this.voinfo.setValue('dataStatus','ACTIVE');
      nextTick(()=>{
        _this.voinfo.saveData().then(res=>{
          checkBlackOrGrey()
          _this.$closeLoading();
          state.dataStatus = res.dataStatus
          _this.$refresh()
          props.refreshTable&&props.refreshTable()
        }).catch(e=>{
          _this.$Message.error(langData.base.appframe.system.saveFailed)
          _this.$closeLoading();
          _this.voinfo.setValue('dataStatus','INACTIVE');
        })
      });
    }

  })

}

const checkBlackOrGrey =()=>{
    _this.$rest.get(`/custInfo/checkBlackGrey/${_this.voinfo.getValue('custName')}/${_this.voinfo.getValue('custCertificateNo')}`,undefined,undefined,'cust').then(res =>{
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
          _this.$Message.error(msg)
      }
    })
}

const tempSave = () =>{
  _this.$openLoading();
  _this.voinfo.setValue('dataStatus','INACTIVE')
  _this.voinfo.saveWithoutValidate((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      _this.voinfo.refresh()
      props.refreshTable&&props.refreshTable()
    }
  })
  _this.$closeLoading();
}

const cancel = () =>{
  _this.$flexTabs.close(props.param.__id)
}

const getCustData = () => {
  _this.$rest.get(`/cust/getCustData/${props.param.id}/ind`,undefined,undefined,'cust').then((res) => {
    if(res.custName){
      state.custName= res.custName
      state.custId= res.custCode
      state.relationId= res.individualId
      state.dataStatus= res.dataStatus
      state.hasInit=true
    }else{
      state.hasInit=false;
      _this.$Modal.warning({
        title:"无客户查看权限!"
      })
    }
  })
}

//页面挂载前，初始化数据源
onBeforeMount(() => {
  getCustData();
})

const _renderIndividual = () => {
  return (
          <TopFixed
              title={state.custName}
              button={!props.param.readOnly&&<>
              {state.dataStatus!='ACTIVE'?<Button onClick={tempSave} type='success' title='暂存的客户无法发起项目，保存后才可使用' size="default">暂存</Button>:null}
              <Button onClick={save} type='success' size="default" style={{ marginLeft: '10px' }}>保存</Button>
              <Button size="default" onClick={cancel} style={{ marginLeft: '10px' }}>取消</Button></>}>
            {state.hasInit?<DetailInfo
              dataFormId="cust-IndividualInfo"
              dataReady={dataReady}
              contextPath={'cust'}
              formReady={formReady}
              reading={props.param.readOnly}
              params={{custId:state.custId,id:props.param.id}}/>:null}
          </TopFixed>
      )
  
}
defineExpose({
  // 暴露方法供父组件调用
  
})
</script>
<style lang='less'>

</style>
