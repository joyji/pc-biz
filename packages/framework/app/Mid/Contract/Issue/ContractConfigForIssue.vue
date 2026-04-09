<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

import { DetailInfo, DataTablePicker, openModal } from "@amix/components";
import EnterpriceContactsList from '../../../Cust/CustomerMana/RelationPages/Enterprise/ContactsTabs/ContactsList.vue';
import IndividualContactsList from '../../../Cust/CustomerMana/RelationPages/Individual/ContactsList.vue';
import {onUnmounted} from "vue";
import {desensitizationName, desensitizationNo} from "@/utils/functions";
let _this  = getCurrentInstance().proxy;
let insThis = {}
const props = defineProps({
  contractDocSignatoryId: String,
  contractDocumentId: String,
  contractApplyId: String,
  operation: String,
  contextPath: {
    type: String,
    default: 'mid',
  }
});
const state = reactive({
  showSignerNameSelect: false,
  showReceiverNameSelect: false,
});

onMounted(() => { });

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const formReady = (voInfo) => {
  insThis.voInfo = voInfo;
};

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo;
  //insThis.voInfo.setItemDict('signerAs', insThis.voInfo.getDictItems('signerAs').filter(item=>['Lessee','Lessor','Supplier','Guarantee','GuaranteeResolutionSigner','LesseeResolutionSigner','Others'].contains(item.code)))
  if (props.operation == 'add') {
    insThis.voInfo.setReadingMode('signerAs', false)
    insThis.voInfo.setReadingMode('signerType', false)
    insThis.voInfo.setValueReadonly("signerAs", false);
    insThis.voInfo.setValueReadonly("signerType", false);
    //签约角色
    insThis.voInfo.setItemOnChange('signerAs', signerAsOnChange)
    //主体类型
    insThis.voInfo.setItemOnChange('signerType', signerTypeOnChange)
    let signerType = insThis.voInfo.getValue('signerType');
    let signerAs = insThis.voInfo.getValue('signerAs');
    if (signerType && signerAs) {
      initEditForm(signerAs, signerType);
    }
  }
}

// 如果是编辑状态，则初始化控件状态可操作
const initEditForm = (signerAs, signerType) => {
  // 出租人,承租人,供应商
  // 自动回显 签章类型为企业签章 主体为法人客户
  if (['Lessor', 'Lessee', 'Supplier'].includes(signerAs)) {
    //主体类型
    insThis.voInfo.setReadingMode('signerType', true)
    insThis.voInfo.setValueReadonly("signerType", true);
    //签约主体不可选
    state.showSignerNameSelect = false
    if( 'Lessor' === signerAs ){
      state.showReceiverNameSelect = false;
    } else {
      state.showReceiverNameSelect = true;
    }
  }
  else if (['LesseeLegalPerson', 'SupplierLegalPerson'].includes(signerAs)) {
    //主体类型
    insThis.voInfo.setReadingMode('signerType', true)
    insThis.voInfo.setValueReadonly("signerType", true);
    //签约主体不可选
    state.showSignerNameSelect = true
    state.showReceiverNameSelect = true;
  }
  // 其他选项
  // 选择权限内法人客户/自然人客户
  else {
    //主体类型
    insThis.voInfo.setReadingMode('signerType', false)
    insThis.voInfo.setValueReadonly("signerType", false);
    //签约主体可选
    state.showSignerNameSelect = true
    state.showReceiverNameSelect = true;
  }
  if (signerType === 'CUST_INFO_COMPANY') {
    insThis.voInfo.setItemSuffix('signerName', state.showSignerNameSelect ? () => chooseEnterpriseList : null);
  } else {
    insThis.voInfo.setItemSuffix('signerName', state.showSignerNameSelect ? () => choosePersonList : null);
  }
}

const signerAsOnChange = (value) => {
  resetInfoData();
  // 出租人,承租人,供应商
  // 自动回显 签章类型为企业签章 主体为法人客户
  if (['Lessor', 'Lessee', 'Supplier'].includes(value)) {
    //主体类型
    insThis.voInfo.setReadingMode('signerType', true)
    insThis.voInfo.setValueReadonly("signerType", true);
    insThis.voInfo.setValue('signerType', 'CUST_INFO_COMPANY')
    //签约主体不可选
    state.showSignerNameSelect = false
    if( 'Lessor' === value ){
      state.showReceiverNameSelect = false;
    } else {
      state.showReceiverNameSelect = true;
    }
    loadRemoteSignerData(insThis.voInfo.getValue('signerAs'), 'CUST_INFO_COMPANY')
  }
  else if (['LesseeLegalPerson', 'SupplierLegalPerson'].includes(value)) {
    //主体类型
    insThis.voInfo.setReadingMode('signerType', true)
    insThis.voInfo.setValueReadonly("signerType", true);
    insThis.voInfo.setValue('signerType', 'CUST_INFO_PERSON')
    //签约主体不可选
    state.showSignerNameSelect = true
    state.showReceiverNameSelect = true;
    loadRemoteSignerData(insThis.voInfo.getValue('signerAs'), 'CUST_INFO_PERSON')
  }
  // 其他选项
  // 选择权限内法人客户/自然人客户
  else {
    //主体类型
    insThis.voInfo.setReadingMode('signerType', false)
    insThis.voInfo.setValueReadonly("signerType", false);
    //签约主体可选
    state.showSignerNameSelect = true
    state.showReceiverNameSelect = true;
    signerTypeOnChange(insThis.voInfo.getValue('signerType'))
  }
}

const signerTypeOnChange = (value) => {
  if (value === 'CUST_INFO_COMPANY') {
    insThis.voInfo.setValue("signPointType", 'ORGANIZE');
    insThis.voInfo.setReadingMode('signPointType', false);
    insThis.voInfo.setItemSuffix('signerName', state.showSignerNameSelect ? () => chooseEnterpriseList : null);
    insThis.voInfo.setItemSuffix("receiverName", state.showReceiverNameSelect ? () => {
      return <Icon type='Icon-Form-SelectPopup-Hover' onClick={() => openContactsList()} />
    } : null);
    // 切换主体类型是重置一些字段
    resetInfoDataOnSignerTypeChange();
  } else {
    insThis.voInfo.setValue("signPointType", 'PERSON');
    insThis.voInfo.setReadingMode('signPointType', true);
    insThis.voInfo.setItemSuffix('signerName', state.showSignerNameSelect ? () => choosePersonList : null);
    insThis.voInfo.setItemSuffix("receiverName", null);
    // 切换主体类型是重置一些字段
    resetInfoDataOnSignerTypeChange();
  }
}

const resetInfoDataOnSignerTypeChange = () => {
  insThis.voInfo.setValue("signerIdentity", '');
  insThis.voInfo.setValue("signerIdentityType", '');
  insThis.voInfo.setValue("signerName", '');
  insThis.voInfo.setValue("custId", '');
  insThis.voInfo.setValue("receiverName", '');
  insThis.voInfo.setValue("receiverContact", '');
  insThis.voInfo.setValue("receiverContactType", '');
  insThis.voInfo.setValue("receiverIdentity", '');
  insThis.voInfo.setValue("receiverIdentityType", '');
  insThis.voInfo.setValue("legalName", '');
  insThis.voInfo.setValue("legalContact", '');
  insThis.voInfo.setValue("legalIdentity", '');
  insThis.voInfo.setValue("legalIdentityType", '');
  insThis.voInfo.setReadingMode('signPointType', false);
}

const resetInfoData = () => {
  //insThis.voInfo.setValue("signerType", '');
  insThis.voInfo.setValue("signerIdentity", '');
  insThis.voInfo.setValue("signPointType", '');
  insThis.voInfo.setValue("signerIdentityType", '');
  insThis.voInfo.setValue("signerName", '');
  insThis.voInfo.setValue("custId", '');
  insThis.voInfo.setValue("receiverName", '');
  insThis.voInfo.setValue("receiverContact", '');
  insThis.voInfo.setValue("receiverContactType", '');
  insThis.voInfo.setValue("receiverIdentity", '');
  insThis.voInfo.setValue("receiverIdentityType", '');
  insThis.voInfo.setValue("legalName", '');
  insThis.voInfo.setValue("legalContact", '');
  insThis.voInfo.setValue("legalIdentity", '');
  insThis.voInfo.setValue("legalIdentityType", '');
  
  //insThis.voInfo.setReadingMode('signerType', false);
  //insThis.voInfo.setReadingMode('signerIdentity', false);
  //insThis.voInfo.setReadingMode('signerIdentityType', false);
  //insThis.voInfo.setReadingMode('signerName', false);
  insThis.voInfo.setReadingMode('signPointType', false);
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
}
// 选择法人客户
const chooseEnterpriseList = <DataTablePicker
  dataFormId="cust-custAll_Picker_Select_Company"
  contextPath="cust"
  pageSize={10}
  dataReady={dataReady1}
  params={{ esign: true }}
  title='选择法人客户'
  onOk={(e, row) => {
    if (!row) {
      Message.warn('请选择一条数据');
      return;
    }
    getCompanySignerInfo(row.id);
  }}
/>

// 选择自然人客户
const choosePersonList = <DataTablePicker
  dataFormId="cust-custAll_Picker_Individual"
  contextPath="cust"
  pageSize={10}
  dataReady={dataReady1}
  title='选择自然人客户'
  onOk={(e, row) => {
    if (!row) {
      Message.warn('请选择一条数据');
      return;
    }
    getPersonSignerInfo(row.id);
  }}
/>

// 获取法人客户签约人信息
const getCompanySignerInfo = (custId) => {
  _this.$rest.post(`/esign/diy/getCompanySignerInfo/${custId}/true`, {},undefined,"mid").then(res => {
    if (res) {
      setSignerInfo(res.data);
    }
  }).catch(error => {
      // 处理异常
      console.log(error);
      _this.$Message.error(error.message)
  })
}

// 获取自然人客户签约人信息
const getPersonSignerInfo = (custId) => {
  _this.$rest.post('/esign/diy/getPersonSignerInfo/' + custId, {},undefined,"mid").then(res => {
    if (res) {
      setSignerInfo(res.data);
    }
  }).catch(error => {
      // 处理异常
      console.log(error);
      _this.$Message.error(error.message)
  })
}

// 设置签约人信息
const setSignerInfo = (data) => {
    insThis.voInfo.setValue("signerType", data.signerType ||  insThis.voInfo.getValue("signerType") );
    insThis.voInfo.setValue("signerIdentity", data.signerIdentity);
    insThis.voInfo.setValue("signerIdentityType", data.signerIdentityType);
    insThis.voInfo.setValue("signerName", data.signerName);
    insThis.voInfo.setValue("custId", data.custId);
    insThis.voInfo.setValue("receiverName", data.receiverName);
    insThis.voInfo.setValue("receiverContact", data.receiverContact);
    insThis.voInfo.setValue("receiverContactType", 'MOBILE');
    insThis.voInfo.setValue("receiverIdentity", data.receiverIdentity);
    insThis.voInfo.setValue("receiverIdentityType", data.receiverIdentityType);

    insThis.voInfo.setValue("legalName", data.legalName);
    insThis.voInfo.setValue("legalContact", data.legalContact);
    insThis.voInfo.setValue("legalIdentity", data.legalIdentity);
    insThis.voInfo.setValue("legalIdentityType", data.legalIdentityType);
}

const loadRemoteSignerData = (signerAs, signerType)=>{
  let contextPath = props.contextPath;
  if(!signerAs || !signerType){
    return
  }
  _this.$rest.get('/contract/signatory/info/signerAs',{ signerAs, signerType, contractApplyId: props.contractApplyId }, {},contextPath )
  .then(res =>{
    res.data && setSignerInfo(res.data)
  })
  .catch(err=>_this.$Message.error(err.message))
}

const openContactsList = () =>{
  const custId = insThis.voInfo.getValue('custId');
  const signerType = insThis.voInfo.getValue('signerType');
  if (signerType === 'CUST_INFO_COMPANY') {
    openEnterpriceReceiverModal(custId)
  } else {
    openIndividualReceiverModal(custId)
  }
}

//法人客户签约人选择
const openEnterpriceReceiverModal = (custId)=>{
  _this.$rest.get(`/cust/getCustData/${custId}/ent`, null, null, 'cust').then((res) => {
    //业务支持和非业务支持ownId有差异、目前非业务支持改组件内部有处理
    openModal(<EnterpriceContactsList param={{ custId: res.enterpriseId || "-1", ownId: res.userCode, getCustCategory: getCustCategory }} hideToDetail={true} contextPath={'cust'} />, {
      title: '请选择签约人',
      defaultButton: true,
      onOk: (modal, component, btn) => {
        let row = component.getSelectedRow();
        if (row == undefined) {
          _this.$Message.warn("请至少选择一条！");
          return;
        }
        setReceiverInfo(row)
        modal.close()
      }
    })
  })
}

//自然人客户签约人选择
const openIndividualReceiverModal = (custId)=>{
  _this.$rest.get(`/cust/getCustData/${custId}/ind`, null, null, 'cust').then((res) => {
    //业务支持和非业务支持ownId有差异、目前非业务支持改组件内部有处理
    openModal(<IndividualContactsList param={{ custId: res.individualId || "-1", ownId: res.userCode }} hideToDetail={true} contextPath={'cust'} />, {
      title: '请选择签约人',
      defaultButton: true,
      onOk: (modal, component, btn) => {
        let row = component.getSelectedRow();
        if (row == undefined) {
          _this.$Message.warn("请至少选择一条！");
          return;
        }
        setReceiverInfo(row)
        modal.close()
      }
    })
  })
}

const getCustCategory = ()=>{
  return null;
}

//设置签约人数据
const setReceiverInfo = (data) =>{
  insThis.voInfo.setValue('receiverName', data['name'])
  insThis.voInfo.setValue('receiverIdentity', data['idNo'])
  insThis.voInfo.setValue('receiverContact', data['mobilePhone'])
}

const save = () => {
  return insThis.voInfo.saveData(null, { ...props });
}

defineExpose({ save,
getInfo:()=>insThis.voInfo
})

const render = () => {
  return (
    <div>
      <DetailInfo
        dataFormId="contractissue-ContractSignMainInfo"
        formReady={formReady}
        dataReady={dataReady}
        params={{ ...props }}
        contextPath={props.contextPath}
      />
    </div>
  );
};
</script>
<style lang="less"></style>
