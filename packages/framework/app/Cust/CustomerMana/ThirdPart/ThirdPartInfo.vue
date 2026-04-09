<template>
  <component :is='_renderThirdPart'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,InputSearch,DatePicker} from "@amix/components"

import BankAccountsList  from'../RelationPages/BankAccountsList.vue'
import ContactsList  from'../RelationPages/ThirdPart/ContactsList.vue'
import CapitalStructure  from'../RelationPages/CapitalStructure.vue'
import EnterpriseRelated  from'../RelationPages/EnterpriseRelated.vue'
import CustomerChangeList from "../RelationPages/ThirdPart/CustomerChangeList.vue";
import {validateIDCard,desensitizationName,desensitizationNo} from '@/utils/functions'
import { ref } from 'vue'


const props = defineProps({
  param : Object,
  refreshTable:String
})

const state = reactive({
  id: props.param.id,
  custName: '',
  custId: '',
  relationId: '',
  hasInit: false
})

let _this  = getCurrentInstance().proxy
_this.roId = props.id

const updateInvoiceCustName = (value)=>{
  _this.voInfo.setValue('invoiceCustName', value);

}
const linkStyle={display: 'flex',alignItems: 'center',height: '32px'};
const openCustScale = () => {
    _this.$flexTabs.open('客户规模标准','Cust/CustomerMana/EnterpriseList/CustInfoScaleStandard')
  }
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemOnChange('custName', (value) => updateInvoiceCustName(value));
  _this.voInfo.setValue('orgId', _this.$cache.getUser().orgId)
  if(props.param.QCCFlag){
    getCustInfoFromQCC()
  }

  if (props.param.customerChangeKey) {
    props.param.customerChangeKey.forEach(item => {
      _this.voinfo.setItemClass(item,'ro-item-warn')
      // _this.voInfo.setItemTemplate(item,(text)=>{
      //   if(text) {
      //     return <Input disabled="true" style={{color: "red", fontSize: "16px"}} value={text}/>
      //   } else {
      //     return <div></div>
      //   }
      // })
    })
  }
  _this.voInfo.setItemNotes('custScale', () => {
      return <a style={linkStyle} onClick={() => openCustScale()}>标准</a>    
    });

  if (!props.param.readOnly) _this.voInfo.setValue('invoiceCustName', _this.voInfo.getValue('custName'))
  if (!props.param.readOnly  ) _this.voInfo.setValue('taxNo', _this.voInfo.getValue('custCertificateNo'))

  _this.voInfo.setItemOnChange('regAddressDetail', (value) => initRegAddressDetail(value));

  if (!props.param.readOnly) {
    _this.voInfo.setItemNotes('bizLicenseExpireDate', () => {
      return <a style={{
      display: 'flex',alignItems: 'center',height: '32px'
      }} onClick={() => initBizLicenseExpireDate()} type='primary'>长期有效</a>;
    }, true);
    _this.voInfo.setItemNotes('bizAddressDetail', () => {
       return  <a style={linkStyle} onClick= {copyRegAddressDetail}>获取注册地址</a>
      });
  }
  if(!props.param.readOnly){
    
      _this.voInfo.setItemSuffix('legalName', () => {
        return (
          <DataTablePicker
            dataFormId="cust-custInd_Picker"
            pageSize={10}
            dataReady={legDataReady}
            title = '请选择法定代表人'
            onOk={(e, row) => {
              row && _this.voInfo.setData({
                legalId: row.id,
                legalName: row.custName,
                legalIdType: row.custCertificateType,
                legalIdNo:row.custCertificateNo,
                legalCellphoneNo:row.telephoneNo
              });
            }}
          />
        );
      });
  }

  _this.voInfo.setItemDict('regCapCurrency', _this.voInfo.getDictItems('regCapCurrency').filter(item => 'CNY、USD、GBP、EUR、JPY、HKD、TWD'.indexOf(item.code) !== -1))

  _this.voInfo.addValidate("checkCertNo", (value, object) => {
    return new Promise((resolve, reject) => {
      if(!value){
                resolve({ passed: true });

      }
      if (_this.voInfo.getValue("legalIdType") === 'document_type1') {
        if(validateIDCard(value)){
           resolve({ passed: true });
        }else{
           resolve({
              passed: false,
              message: "请输入18位正确的公民身份证号码",
            });
        }
      } else if (_this.voInfo.getValue("legalIdType") === 'document_type.6') {
        if (value.length > 12 || /^[0-9]*$/.test(value)) {
          resolve({
            passed: false,
            message: "护照号码不得超过12位,前三位为国际代码",
          });
        } else {
          resolve({ passed: true });
        }
      } else if (_this.voInfo.getValue("legalIdType") === 'document_type7') {
        if (value && value.length === 9 && (value.substr(0,1) === 'H' || value.substr(0,1) ==='M')
            && /^[0-9]*$/.test(value.substr(2, 7)) && (/^[0-9]*$/.test(value.substr(1, 1)) || value.substr(1, 1) === 'A')) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "必须为9位，HA/MA/H/M开头，后面数字",
          });
        }
      } else if (_this.voInfo.getValue("legalIdType") === 'document_type8') {
        if (value.length !== 8 || !/^[0-9]*$/.test(value)) {
          resolve({
            passed: false,
            message: "台湾居民往来大陆通行证错误",
          });
        } else {
          resolve({ passed: true });
        }
      } else if (_this.voInfo.getValue("legalIdType") === 'document_type16') {
        if (value.length === 18) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "请输入18位统一社会信用代码",
          });
        }
      } else if (_this.voInfo.getValue("legalIdType") === 'document_type15') {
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
  _this.voInfo.addValidate('checkRegAmount',(value,object)=>{
    return new Promise((resolve,reject)=>{
      if(_this.voInfo.getValue("regCapAmt") && (_this.voInfo.getValue("regCapAmt") < 10000 || _this.voInfo.getValue("regCapAmt") > 99999999999)){
          resolve({
             passed:false,
            message:'注册资本不能小于1万，且小数点前不能超过7位',
          });
      }else{
          resolve({ passed: true });

      }
    })
  })
if (!props.param.readOnly){
   _this.voInfo.setItemSuffix('openingBank', () => {
      return (
        <DataTablePicker
          dataFormId="common-bankLine"
          pageSize={10}
          dataReady={dataReady1}
          contextPath='config'
          formReady={(volist)=>volist.addTemplate([<div style={{color:'red'}}>若查询不到开户行信息，请联系系统管理员</div>])}
          openAdSearch={true}
          title = '请选择开户行信息'
          showClearBtn={true}
          clear={()=>{
            _this.voInfo.setData({
              // bankType: row.bnknbr,//银行类型
              openingBank:null,//开户行
              // bankAccountNo:row.brdnbr,//联行号
              // regaddressdetail:row.pvccod+'0000',//省
              // regaddressdetail:row.ctycod,//省市
              // province:row.pvccod,//省
              // city:row.ctycod//市
            });
          }}
          onOk={(e, row) => {
            row && _this.voInfo.setData({
              // bankType: row.bnknbr,//银行类型
              openingBank:row.whlnam,//开户行
              // bankAccountNo:row.brdnbr,//联行号
              // regaddressdetail:row.pvccod+'0000',//省
              // regaddressdetail:row.ctycod,//省市
              // province:row.pvccod,//省
              // city:row.ctycod//市
            });
            // _this.voInfo.setItemBottomTip('regaddressdetail','省份：'+row.pvccod +'市区'+ row.ctycod)

          }}
        />
      );
    });
}
  

} 
const copyRegAddressDetail= () =>{
    _this.voInfo.setValue('bizAddressDetail',_this.voInfo.getValue('regAddressDetail'))
  }
const  legDataReady =(legVoList)=>{
  
  legVoList.setColumnTemplate('custName',(text,item)=>{
    return desensitizationName(text)
  })
  legVoList.setColumnTemplate('custCertificateNo',(text,item)=>{
      if(item.custCertificateType === 'document_type1'){
        return(<span>{desensitizationNo(4,4,text)}</span>)
      }else{
        return(<span>{desensitizationNo(2,2,text)}</span>)
      }
  })
  legVoList.setColumnTemplate('telephoneNo',(text,item)=>{      
    if(item.telephoneNo){
        return(<span>{desensitizationNo(4,4,text)}</span>)
      }

  })
}
  const dataReady1 =(voList)=>{
  _this.voList = voList
  _this.voList.getData().forEach(element => {
    element.pvccod = element.pvccod +'0000'
  });
  //省份
  _this.pvccodDictItems = _this.voList.getColumnDict('pvccod')
   const pvccodDictItems1 = _this.pvccodDictItems.filter(item => item.sortCode.length == 2)
      _this.voList.setColumnDict('pvccod', pvccodDictItems1)
  //城市
  _this.ctycodDictItems = _this.voList.getColumnDict('ctycod')
   const ctycodDictItems1 = _this.pvccodDictItems.filter(item => item.sortCode.length == 4 || item.code != '110000' || item.code != '120000' || item.code != '310000' || item.code != '500000')
      _this.voList.setColumnDict('ctycod', ctycodDictItems1)

}
const getCustInfoFromQCC =async (value) =>{
    if (!state.readOnly) {
     await _this.$rest.post('/qcc/getQccInfoByApiCode735',{
      custName:state.custName,
      dictCode:'050501'
    }).then(res=>{
      if(res.code==='00000000'){
        var obj =JSON.parse(res.data);
        //法定代表人
        _this.voInfo.setValue('legalName',  obj.OperName)
        //成立日期
        _this.voInfo.setValue('establishDate',  dayjs(obj.StartDate).format("YYYY-MM-DD"))
        //营业许可证到期日
        _this.voInfo.setValue('bizLicenseExpireDate', obj.TermEnd)
        //联系电话
        _this.voInfo.setValue('telephoneNo', obj.ContactInfo.PhoneNumber)
        //注册资本（RMB万元）
        _this.voInfo.setValue('regCapAmt', parseFloat(obj.RegistCapi.split('万元人民币')[0])*10000)
        //注册地址
        _this.voInfo.setValue('regAddressDetail', obj.Address)
        // _this.voInfo.setItemBottomTip('regAddressDetail',obj.Address)
        //经营范围
        _this.voInfo.setValue('bizScope', obj.Scope)
      }
    })
    }
  }
const initBizLicenseExpireDate = () => {
  _this.voInfo.setValue('bizLicenseExpireDate','2099-12-31')
}

const initRegAddressDetail = (value) => {
  if (!state.readOnly) {
      const a = JSON.parse(value).nameAddress
      const b = JSON.parse(value).detailAddress
      a.replace(/\s+/g, '')
      _this.voInfo.setValue('invoiceAddress', a.replace(/\s+/g, '') + b.replace(/\s+/g, ''));//+JSON.parse(value).detailAddress
    }
}
const selectedUserName=ref('')
const formReady = (voinfo) =>{
  _this.voInfo=voinfo
  _this.voInfo.hiddenItemLabel('bankAccountsInfo',true)
  _this.voInfo.hiddenItemLabel('contactsInfo',true)
  _this.voInfo.hiddenItemLabel('enterpriseRelated',true)
  _this.voInfo.hiddenItemLabel('capitalStructure',true)
  _this.voInfo.hiddenItemLabel('hisRecord',true)
  /*银行账户信息 */
  _this.voInfo.setGroupTemplate("0004", () => {
    return <BankAccountsList param= {{custId:state.relationId,id:props.param.id,readOnly:props.param.readOnly,custName:_this.voInfo.getValue('custName')}}/>
  });
  /* 联系人信息*/
  _this.voInfo.setGroupTemplate("0005", () => {
    return <ContactsList param= {{custId:state.relationId,readOnly:props.param.readOnly}}/>
  });
  /*关联企业 */
  _this.voInfo.setGroupTemplate("0006", () => {
    return <EnterpriseRelated param= { props.param}/>
  });
  /*股本结构 */
  _this.voInfo.setGroupTemplate("0007", () => {
    return <CapitalStructure param= { props.param}/>
  });
  /*历史记录 */
  _this.voInfo.setGroupTemplate("0008", () => {
    return <CustomerChangeList param= { props.param}/>
  });
  if(!props.param.readOnly){
     _this.$rest.get(`/custInfo/thirdPartCheckEdit/${_this.voInfo.getValue('custName')}/${_this.voInfo.getValue('custCertificateNo')}`)
          .then(res => {
            if (res && res.data) {
                _this.voInfo.setValueReadonly('custName',true)
            }else{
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
                  if (_this.voinfo.getValue('custCertificateNo') !== record.creditCode) {
                    _this.$Message.error('所选客户证件号码与现有客户证件号码不一致，请核验！')
                    return;
                  }
                  state.custName = record.name
                  _this.voInfo.setValue('custName',record.name)
                  _this.voInfo.setValue('custCertificateNo',record.creditCode)
                  _this.voInfo.setValue('invoiceCustName', record.name)
                  getCustInfoFromQCC();
                }}
                />
              })
              */

              _this.voInfo.setItemTemplate('custName',(text)=>{
                selectedUserName.value=text;
                return <InputSearch
                  v-model={[selectedUserName.value, 'modelValue']} // 双向绑定
                  getRemote={getRemoteData} // 远程数据获取函数
                  displayField={"name"} // 显示字段
                  delay={200}   // 搜索延迟
                  onChange={(value)=>{
                    _this.voInfo.setValue('custName',value)
                  }}                                       
                  onSelect={(record)=>{                                // 选中事件
                    if (_this.voInfo.getValue('custCertificateNo') !== record.creditCode) {
                      _this.$Message.error('所选客户证件号码与现有客户证件号码不一致，请核验！')
                      return;
                    }
                    state.custName = record.name
                    _this.voInfo.setValue('custName',record.name)
                    _this.voInfo.setValue('custCertificateNo',record.creditCode)
                    _this.voInfo.setValue('invoiceCustName', record.name)
                    getCustInfoFromQCC();
                  }}      
                />
              })

            } 
          })
     
  }
   _this.voInfo.addValidate("checkCustCertificateNo", (value, object) => {
      return new Promise((resolve, reject) => {
        if (_this.voinfo.getValue("custCertificateType") === 'document_type16') {
            if (value &&  value.length == 18  && /^[A-Z0-9]/.test(value)) {
              resolve({ passed: true });
            } else {
              resolve({
                passed: false,
                message: "请输入正确18位统一社会信用代码(大写英文加数字)",
              });
            }
        } else if (_this.voinfo.getValue("custCertificateType") === 'document_type15') {
          if (value &&  value.length >= 50 || !/^[A-Za-z0-9]+$/.test(value)) {
              resolve({
                passed: false,
                message: "其他证件编号不得超过50位且不能包含特殊字符",
              });
            } else {
              resolve({ passed: true });
            }
        } else {
          resolve({ passed: true }); 
        }
      });
    }) 
  _this.voInfo.setItemTemplate('establishDate',(text)=>{
      return <DatePicker value = {text} disabledDate={disabledDate} disabled ={state.readOnly}/>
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
 const disabledDate = (current) => {
  return current && current > dayjs().endOf("day").subtract(0, "day");
};
const saveThirdPart = (cb) => {
  _this.voInfo.validate(error =>{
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
        _this.$Message.error(msg)
        _this.voInfo.setValue('dataStatus','ACTIVE')
        nextTick(()=>{
          _this.voInfo.saveData().then(res=>{
            _this.$closeLoading();
            state.dataStatus = res.dataStatus
            _this.$refresh()
            props.refreshTable&&props.refreshTable()
          }).catch(e=>{
            _this.$Message.error(langData.base.appframe.system.saveFailed)
            _this.$closeLoading();
            _this.voInfo.setValue('dataStatus','INACTIVE');
          })
        });
    }else{
      _this.voInfo.setValue('dataStatus','ACTIVE')
      nextTick(()=>{
        _this.voInfo.saveData().then(res=>{
          _this.$closeLoading();
          state.dataStatus = res.dataStatus
          _this.$refresh()
          props.refreshTable&&props.refreshTable()
        }).catch(e=>{
          _this.$Message.error(langData.base.appframe.system.saveFailed)
          _this.$closeLoading();
          _this.voInfo.setValue('dataStatus','INACTIVE');
        })
      });
    }
  })
    }else{
      _this.$Message.error("信息录入不完整或录入错误，请确认。");
    }
  })
  
  
  
}

const tempSave = () =>{
  _this.voInfo.setValue('dataStatus','INACTIVE')
  _this.voInfo.saveWithoutValidate((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    }
  })
}

const getCustData = () => {
  _this.$rest.get(`/cust/getCustData/${props.param.id}/third`).then((res) => {
    if(res.custName){
    state.custName= res.custName
    state.custId= res.custCode
    state.relationId= res.thirdPartyId
    state.hasInit=true;
  }else{
    state.hasInit=false;
    _this.$Modal.warning({
      title:"无客户查看权限!"
    })
  }
  })
}

const cancel = () =>{
  _this.$flexTabs.close(props.param.__id)
}

//页面挂载前，初始化数据源
onBeforeMount(() => {
  getCustData();
})

const _renderThirdPart = () => {
  return (
          <TopFixed 
          title={state.custName}
          button={!props.param.readOnly&&<> 
              <Button onClick={saveThirdPart} type='success' icon='Icon-Table-Details-Nomal' size="default" style={{ marginLeft: '10px' }}>保存</Button>
              <Button size="default" onClick={cancel} style={{ marginLeft: '10px' }}>取消</Button></>}>
            {state.hasInit?<DetailInfo
              dataFormId="cust-ThirdPartInfo"
              dataReady={dataReady}
              formReady={formReady}
              contextPath={'cust'}
              reading={props.param.readOnly}
              params={{custId:state.custId,id:props.param.id}}/>:null}
          </TopFixed>
      )
}
defineExpose({
  // 暴露方法供父组件调用
  saveThirdPart
})
</script>
<style lang='less'>

</style>
