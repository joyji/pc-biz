<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
//新增签约方配置 组件
import { DetailInfo, DataTablePicker, openModal, Select } from "@amix/components";
import {desensitizationName, desensitizationNo} from "@amix/framework/src/utils/functions";
const { _prefix } = inject('GLOBAL_CONFIG', {})

const COMPONENT_NAME = 'RoContractPartyDetail'

defineOptions({
  name: COMPONENT_NAME
})



const  _this  = getCurrentInstance().proxy;
let detailThis = {}
const props = defineProps(["data", 'param', 'contractDocumentId', 'detailInfo', 'contractId', 'operation', 'changeContent'])
const state = reactive({})

onMounted(() => {
})

const formReady = (voInfo) => {
  detailThis.voInfo = voInfo;
  detailThis.voInfo.setItemRequired('receiverContact', true);
  detailThis.voInfo.setItemOnChange('signerAs', signerAsOnChange);
  // 签约主体类型选择事件
  detailThis.voInfo.setItemOnChange('signerType', signerTypeOnChange);
  if (props.operation && props.operation === 'edit') {
    detailThis.voInfo.setValueReadonly("signerAs", true);
    detailThis.voInfo.setReadingMode("signerAs", true);
    detailThis.voInfo.setValueReadonly("signerType", true);
    detailThis.voInfo.setReadingMode("signerType", false);
  } else {
  detailThis.voInfo.setReadingMode('signPointType', true);
  }
};

// 签约主体类型选择事件
const signerTypeOnChange = (value) => {
  resetInfoData();
  // 是否需要手动选择客户
  if (isChooseCustInfo) {
    if (value === 'CUST_INFO_COMPANY') {
      detailThis.voInfo.setReadingMode('signPointType', false);
      detailThis.voInfo.setItemSuffix('signerName', () => {
        return chooseEnterpriseList;
      });
      // 切换主体类型是重置一些字段
      resetInfoDataOnSignerTypeChange();
    } else {
      detailThis.voInfo.setValue("signPointType", 'PERSON');
      detailThis.voInfo.setReadingMode('signPointType', true);
      detailThis.voInfo.setItemSuffix('signerName', () => {
        return choosePersonList;
      });
      // 切换主体类型是重置一些字段
      resetInfoDataOnSignerTypeChange();
    }
  } else {
    detailThis.voInfo.setItemTemplate('signerName', () => {
        return <Text/>
      });
  }
}

const resetInfoDataOnSignerTypeChange = () => {
  detailThis.voInfo.setValue("signerIdentity", '');
  detailThis.voInfo.setValue("signerIdentityType", '');
  detailThis.voInfo.setValue("signerName", '');
  detailThis.voInfo.setValue("custId", '');
  detailThis.voInfo.setValue("receiverName", '');
  detailThis.voInfo.setValue("receiverContact", '');
  detailThis.voInfo.setValue("receiverContactType", '');
  detailThis.voInfo.setValue("receiverIdentity", '');
  detailThis.voInfo.setValue("receiverIdentityType", '');
  detailThis.voInfo.setValue("legalName", '');
  detailThis.voInfo.setValue("legalContact", '');
  detailThis.voInfo.setValue("legalIdentity", '');
  detailThis.voInfo.setValue("legalIdentityType", '');
  detailThis.voInfo.setReadingMode('signPointType', false);
}


// 是否需要选择客户信息 如果是非合同或者是合同并且是非出租人、承租人、供应商，都需要手动选择签约人信息
let isChooseCustInfo = false;

// 签署角色选择
const signerAsOnChange = (value) => {
  resetInfoData();
  // 如果业务场景是合同
  if (props.contractId) {
    // 出租人
    if (detailThis.voInfo.getValue('signerAs') === 'Lessor') {
      contractReadonly(true);
      contractRequired(false);
      detailThis.voInfo.setItemRequired('receiverName',false);
      detailThis.voInfo.setItemRequired('receiverIdentity',false);
      getLessorInfo(props.contractId);
      isChooseCustInfo = false;
    }
    // 承租人
    else if (detailThis.voInfo.getValue('signerAs') === 'Lessee') {
      contractReadonly(true);
      getLesseeInfo(props.contractId);
      contractRequired(true);
      isChooseCustInfo = false;
    }
    //资产变更 原承租人
    else if (detailThis.voInfo.getValue('signerAs') === 'OriginalLessee'  && props.param.documentType ==='ASSET_CHANGE') {
      contractReadonly(true);
      getLesseeInfo(props.contractId);
      contractRequired(true);
      isChooseCustInfo = false;
    }
    // 资产变更 现承租人
    else if (detailThis.voInfo.getValue('signerAs') === 'NewLessee'  && props.param.documentType ==='ASSET_CHANGE') {
      getNewLesseeInfo(props.param.objectId);
      contractRequired(true);
      isChooseCustInfo = false;
    }
    // 供应商
    else if (detailThis.voInfo.getValue('signerAs') === 'Supplier') {
      contractReadonly(true);
      getSupplierInfo(props.contractId);
      contractRequired(true);
      isChooseCustInfo = false;
    } else {
      detailThis.voInfo.setValue("signerType", '');
      // 手动选择
      isChooseCustInfo = true;
      contractReadonly(false);
      contractRequired(true);
    }
  }
  else {
    // 手动选择
    if(detailThis.voInfo.getValue('signerAs') === 'Lessor' && props.param.objectType === 'SUPPLIER'){
      contractReadonly(true);
      getLesseeResult();
      contractRequired(false);
      detailThis.voInfo.setItemRequired('receiverName',false);
      detailThis.voInfo.setItemRequired('receiverIdentity',false);
      isChooseCustInfo = false;
    }else if(detailThis.voInfo.getValue('signerAs') === 'Supplier' && props.param.objectType === 'SUPPLIER'){
      contractReadonly(true);
      getSupplierResult();
      contractRequired(true);
      isChooseCustInfo = false;
      detailThis.voInfo.setValueReadonly("signPointType", false);
    }else if (detailThis.voInfo.getValue('signerAs') === 'Lessor') {
      detailThis.voInfo.setValueReadonly("signerName", false);
      detailThis.voInfo.setValueReadonly("signerType", true);
      detailThis.voInfo.setValueReadonly("signPointType", true);
      detailThis.voInfo.setValue("signPointType", 'ORGANIZE');
      contractRequired(false);
      detailThis.voInfo.setItemRequired('receiverName',false);
      detailThis.voInfo.setItemRequired('receiverIdentity',false);
      chooseLessorList();
    }  else {
      detailThis.voInfo.setValueReadonly("signerName", true);
      detailThis.voInfo.setValue("signerType", '');
      detailThis.voInfo.setValueReadonly("signPointType", false);
      isChooseCustInfo = true;
      contractReadonly(false);
      contractRequired(true);
      detailThis.voInfo.setItemTemplate('signerName', () => {
        return <Text/>
      });
    }
  }
}

const signerAsEditModeInit = () => {
  // 如果业务场景是合同
  if (props.contractId) {
    // 出租人
    if (detailThis.voInfo.getValue('signerAs') === 'Lessor') {
      contractReadonly(true);
      contractRequired(false);
      detailThis.voInfo.setItemRequired('receiverName',false);
      detailThis.voInfo.setItemRequired('receiverIdentity',false);
    }
    // 承租人
    else if (detailThis.voInfo.getValue('signerAs') === 'Lessee') {
      contractReadonly(true);
      contractRequired(true);
    }
    //资产变更 原承租人
    else if (detailThis.voInfo.getValue('signerAs') === 'OriginalLessee'  && props.param.documentType ==='ASSET_CHANGE') {
      contractReadonly(true);
      contractRequired(true);
    }
    // 资产变更 现承租人
    else if (detailThis.voInfo.getValue('signerAs') === 'NewLessee'  && props.param.documentType ==='ASSET_CHANGE') {
      contractRequired(true);
    }
    // 供应商
    else if (detailThis.voInfo.getValue('signerAs') === 'Supplier') {
      contractReadonly(true);
      contractRequired(true);
    } else {
      detailThis.voInfo.setValue("signerType", '');
      contractReadonly(false);
      contractRequired(true);
    }
  }
  else {
    // 手动选择
    if(detailThis.voInfo.getValue('signerAs') === 'Lessor' && props.param.objectType === 'SUPPLIER'){
      contractReadonly(true);
      contractRequired(false);
      detailThis.voInfo.setItemRequired('receiverName',false);
      detailThis.voInfo.setItemRequired('receiverIdentity',false);
    }else if(detailThis.voInfo.getValue('signerAs') === 'Supplier' && props.param.objectType === 'SUPPLIER'){
      contractReadonly(true);
      contractRequired(true);
      detailThis.voInfo.setValueReadonly("signPointType", false);
    }else if (detailThis.voInfo.getValue('signerAs') === 'Lessor') {
      detailThis.voInfo.setValueReadonly("signerName", false);
      detailThis.voInfo.setValueReadonly("signerType", true);
      detailThis.voInfo.setValueReadonly("signPointType", true);
      detailThis.voInfo.setValue("signPointType", 'ORGANIZE');
      contractRequired(false);
      detailThis.voInfo.setItemRequired('receiverName',false);
      detailThis.voInfo.setItemRequired('receiverIdentity',false);
    }  else {
      detailThis.voInfo.setValueReadonly("signerName", true);
      detailThis.voInfo.setValueReadonly("signPointType", false);
      contractReadonly(false);
      contractRequired(true);

    }
  }
}

// 页面数据重置
const resetInfoData = () => {
  //detailThis.voInfo.setValue("signerType", '');
  detailThis.voInfo.setValue("signerIdentity", '');
  detailThis.voInfo.setValue("signPointType", '');
  detailThis.voInfo.setValue("signerIdentityType", '');
  detailThis.voInfo.setValue("signerName", '');
  detailThis.voInfo.setValue("custId", '');
  detailThis.voInfo.setValue("receiverName", '');
  detailThis.voInfo.setValue("receiverContact", '');
  detailThis.voInfo.setValue("receiverContactType", '');
  detailThis.voInfo.setValue("receiverIdentity", '');
  detailThis.voInfo.setValue("receiverIdentityType", '');
  detailThis.voInfo.setValue("legalName", '');
  detailThis.voInfo.setValue("legalContact", '');
  detailThis.voInfo.setValue("legalIdentity", '');
  detailThis.voInfo.setValue("legalIdentityType", '');
  
  //detailThis.voInfo.setReadingMode('signerType', false);
  //detailThis.voInfo.setReadingMode('signerIdentity', false);
  //detailThis.voInfo.setReadingMode('signerIdentityType', false);
  //detailThis.voInfo.setReadingMode('signerName', false);
  detailThis.voInfo.setReadingMode('signPointType', false);
}

//出租人选择
const chooseLessorList = () => {
  _this.$rest.post('/esign/diy/getLessorInfoList', {},undefined,'mid').then(res => {
    if (res) {
      detailThis.voInfo.setItemTemplate('signerName', () => {
        return <Select
            options={res.data}
            placeholder="请选择"
            showArrow={false}
            filterOption={false}
            onChange={(value) => getLessorInfoById(value)}
        />
      });
    }
  }).catch(error => {
    // 处理异常
    console.log(error);
    _this.$Message.error(error.message)
  })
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
/>;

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


// 根据ID获取出租人信息
const getLessorInfoById = (lessorId) => {
  _this.$rest.post('/esign/diy/getLessorInfoById/' + lessorId, {},undefined,'mid').then(res => {
    if (res) {
      detailThis.voInfo.setValue("signerType", 'CUST_INFO_COMPANY');
      detailThis.voInfo.setValue("signerIdentity", res.data.taxIdentificationNumber);
      // 统一社会信用代码
      detailThis.voInfo.setValue("signerIdentityType", 'document_type16');
      detailThis.voInfo.setValue("signPointType", 'ORGANIZE');
      detailThis.voInfo.setValue("signerName", res.data.lessorName);
      detailThis.voInfo.setValue("custId", res.data.lessorId);
      detailThis.voInfo.setReadingMode("signPointType", true);
      detailThis.voInfo.setItemRequired("receiverContact",false);
    }
  }).catch(error => {
      // 处理异常
      console.log(error);
      _this.$Message.error(error.message)
  })
}

// 获取合同的出租人信息
const getLessorInfo = (contractId) => {
  _this.$rest.post('/esign/diy/getLessorInfo/' + contractId, {},undefined,'mid').then(res => {
    if (res) {
      detailThis.voInfo.setValue("signerType", 'CUST_INFO_COMPANY');
      detailThis.voInfo.setValue("signerIdentity", res.data.taxIdentificationNumber);
      // 统一社会信用代码
      detailThis.voInfo.setValue("signerIdentityType", 'document_type16');
      detailThis.voInfo.setValue("signPointType", 'ORGANIZE');
      detailThis.voInfo.setValue("signerName", res.data.lessorName);
      detailThis.voInfo.setValue("custId", res.data.lessorId);
      detailThis.voInfo.setReadingMode("signPointType", true);
      detailThis.voInfo.setItemRequired("receiverContact",false);
    }
  }).catch(error => {
      // 处理异常
      console.log(error);
      _this.$Message.error(error.message)
  })
}

// 获取合同的承租人信息
const getLesseeInfo = (contractId) => {
  _this.$rest.post('/esign/diy/getLesseeInfo/' + contractId, {},undefined,'mid').then(res => {
    if (res) {
      setSignerInfo(res.data);
    }
  }).catch(error => {
      // 处理异常
      console.log(error);
      _this.$Message.error(error.message)
  })
}
//资产变更 获取合同的现承租人信息
const getNewLesseeInfo = (flowId) => {
  _this.$rest.post(`/assetchange/getNewLesseeInfo/${flowId}`, {},undefined,'after').then(res => {
    if (res.data) {
      setSignerInfo(res.data);
    }else {
      isChooseCustInfo = true;
      contractReadonly(false);
    }
  }).catch(error => {
    // 处理异常
    console.log(error);
    _this.$Message.error(error.message)
  })
}

// 获取合同的承租人信息
const getLesseeResult = () => {
  _this.$rest.get(`/supp/contract/getLessorInfo/${props.param.objectId}`, {},undefined,'cust').then(res => {
    if (res) {
      getLessorInfoById(res);
    }
  }).catch(error => {
    // 处理异常
    console.log(error);
    _this.$Message.error(error.message)
  })
}

// 获取合同的供应商信息
const getSupplierResult = () => {
  _this.$rest.get(`/supp/contract/getSupplierInfo/${props.param.objectId}`, {},undefined,'cust').then(res => {
    if (res) {
      setSignerInfo(res.data);
    }
  }).catch(error => {
    // 处理异常
    console.log(error);
    _this.$Message.error(error.message)
  })
}

// 获取合同的供应商信息
const getSupplierInfo = (contractId) => {
  _this.$rest.post('/esign/diy/getSupplierInfo/' + contractId, {},undefined,'mid').then(res => {
    if (res) {
      setSignerInfo(res.data);
    }
  }).catch(error => {
      // 处理异常
      console.log(error);
      _this.$Message.error(error.message)
  })
}

// 获取法人客户签约人信息
const getCompanySignerInfo = (custId) => {
  _this.$rest.post('/esign/diy/getCompanySignerInfo/' + custId, {},undefined,'mid').then(res => {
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
  _this.$rest.post('/esign/diy/getPersonSignerInfo/' + custId, {},undefined,'mid').then(res => {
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
    if (data.signerType) {
      detailThis.voInfo.setValue("signerType", data.signerType);
    }
    detailThis.voInfo.setValue("signerIdentity", data.signerIdentity);
    detailThis.voInfo.setValue("signerIdentityType", data.signerIdentityType);
    detailThis.voInfo.setValue("signerName", data.signerName);
    detailThis.voInfo.setValue("custId", data.custId);
    detailThis.voInfo.setValue("receiverName", data.receiverName);
    detailThis.voInfo.setValue("receiverContact", data.receiverContact);
    detailThis.voInfo.setValue("receiverContactType", 'MOBILE');
    detailThis.voInfo.setValue("receiverIdentity", data.receiverIdentity);
    detailThis.voInfo.setValue("receiverIdentityType", data.receiverIdentityType);

    detailThis.voInfo.setValue("legalName", data.legalName);
    detailThis.voInfo.setValue("legalContact", data.legalContact);
    detailThis.voInfo.setValue("legalIdentity", data.legalIdentity);
    detailThis.voInfo.setValue("legalIdentityType", data.legalIdentityType);
}

// 合同数据控件只读
const contractReadonly = (isReadonly) => {
  if (isReadonly) {
    detailThis.voInfo.setItemSuffix('signerName', () => {
      return '';
    });
  }
  detailThis.voInfo.setValueReadonly("signerType", isReadonly);
  detailThis.voInfo.setReadingMode("signerType", isReadonly);
}

// 合同数据控件可编辑
const contractRequired = (isRequired) => {

  detailThis.voInfo.setItemRequired('receiverContact',isRequired);
}

const signPointTypeOnChange = (value) => {
}

const dataReady = (voInfo) => {
  detailThis.voInfo = voInfo;
  signerAsEditModeInit();
  changeContentType(props.changeContent)
   detailThis.voInfo.setValue("contractDocumentId", props.contractDocumentId);
   if (props.operation && props.operation === 'edit') {
    detailThis.voInfo.setValue("signPointType", props.data.signPointType);
    detailThis.voInfo.setValue("stampType", props.data.signPointType);
   }
};

const changeContentType = (value) => {
    if(value != null && value != undefined){
        if(value.includes('asset_change_content.03')){
            detailThis.voInfo.setItemDict('signerAs', ()=>{
              return detailThis.voInfo.getDictItems('signerAs').filter(item => !['Lessee'].contains(item.code));
            });
        }else{
            detailThis.voInfo.setItemDict('signerAs', ()=>{
              return detailThis.voInfo.getDictItems('signerAs').filter(item => !['OriginalLessee','NewLessee'].contains(item.code));
            });
        }
    }
}

const saveSignatoryConfig = (cb) => {
  detailThis.voInfo.saveData((err, value) => {
    if (!err) {
      cb && cb();
    }
  });
}

const render = () => {
  return (<div>
    <DetailInfo
      dataFormId="esign-ESignSignatoryConfigDetail"
      contextPath = {'mid'}
      formReady={formReady}
      dataReady={dataReady}
      params={{ contractDocSignatoryId: props.param.contractDocSignatoryId }}
    />
  </div>)
}
defineExpose({ saveSignatoryConfig })
</script>

<style lang="less">
.onlineSigning{
  width: 100%;
}
</style>
