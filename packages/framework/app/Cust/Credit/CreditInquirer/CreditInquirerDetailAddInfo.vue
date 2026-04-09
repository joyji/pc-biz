<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Upload } from '@amix/components';
import { nextTick, reactive, useAttrs } from 'vue';

let _this  = getCurrentInstance().proxy
const props = defineProps({
  creditInquirerObject:Object,
  applyId:String,
  taskDefKey:String,
  roleType:String,
  flag:String
 },
 )
const attrs = useAttrs()
const taskDefKey= props.taskDefKey
const roleType=props.roleType

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  // 如果是修改不能显示
  if (props.flag) {
    voInfo.setItemSuffix('custName', (value, item) => {
      return appendModalInput();
    });
  }
  _this.idNoOne=_this.voInfo.getValue('idNo')
  voInfo.setValue("applyId",props.applyId)
  voInfo.setValue("lastQueryReason",props.creditInquirerObject?.lastQueryReason)
  voInfo.setValue("lastApprover",props.creditInquirerObject?.lastApprover)
  voInfo.setValue("lastQueryDate",props.creditInquirerObject?.lastQueryDate)
  voInfo.setValue("custType",props.creditInquirerObject?.custType)
  _this.dictItems = JSON.parse(JSON.stringify(_this.voInfo.getDictItems('queryReason')))
  _this.idTypeDictItems = JSON.parse(JSON.stringify(_this.voInfo.getDictItems('idType')))
  if(taskDefKey ==='manager_23'|| taskDefKey ==='manager_24'|| taskDefKey ==='manager_25'){
    // 展示法人代表
    _this.voInfo.setItemVisible('legalName',true)
  }
  if(taskDefKey ==='manager_23' || taskDefKey ==='manager_25'){
    _this.voInfo.setValueReadonly('companyEntity',true)
  }else{
    // 查询主体
    _this.voInfo.setValueReadonly('companyEntity',true)
  }
  if(taskDefKey !=='manager_23' && taskDefKey !=='manager_25'){
    _this.voInfo.setItemVisible('archiveFileType',false)
  }else if((taskDefKey ==='manager_23' && roleType === 'R0503')){
    // 操作岗 合同 发起人为资产岗
    _this.voInfo.setValue('archiveFileType', '4');
    _this.voInfo.setItemRequired('archiveFileType', true);
    _this.voInfo.setValueReadonly('queryReason', true);
  }else if (taskDefKey ==='manager_23') {
    _this.voInfo.setItemRequired('archiveFileType', true);
  }else if(taskDefKey ==='manager_25'){
    // 回传岗
    const signMethod=_this.voInfo.getValue('signMethod')
    if(signMethod==='1'){
      // 线上 电子签（线上）
      _this.voInfo.setValue('archiveFileType', '0');
    }
    _this.voInfo.setItemRequired('archiveFileType', true);
    _this.voInfo.setValueReadonly('queryReason', true);
    // 回传岗可以看见客户二要素校验结果
    _this.voInfo.setItemVisible('verifyResult',true)
  } 
  if(taskDefKey==='manager_21'){
    // 资产岗
    _this.voInfo.setValueReadonly('authorizationStartDate', false);
    _this.voInfo.setValueReadonly('authorizationExpirationDate', false);
    _this.voInfo.setItemRequired('authorizationStartDate', true);
    _this.voInfo.setItemRequired('authorizationExpirationDate', true);
  }
  _this.voInfo.addValidate("checkCertNo", (value, object) => {
    return new Promise((resolve, reject) => {
      if(object.idType==='document_type26'){
        _this.voInfo.invoke('checkCertNo',{..._this.voInfo.getData(),idNo:value}).then(() => {
          resolve({ passed: true });
        }).catch(e=>{
          resolve({
            passed: false,
            message: "中征码不符合校验规则",
          });
        });
      }else{
        resolve({ passed: true });
      }
    });
  });
  custTypeChange(_this.voInfo.getValue('custType'))
  idNoOnchange(_this.voInfo.getValue('idType'))
  _this.voInfo.setItemOnChange('idType',valueType => {
    idNoOnchange(valueType)
  });
  _this.voInfo.setItemOnChange('custType',valueType => {
    custTypeChange(valueType)
  });
  // 授权书方式signMethod
  const signMethod = _this.voInfo.getValue('signMethod')
  if(signMethod==='1'){
    // 线上
    _this.voInfo.setValueReadonly('authorizationStartDate', true);
    _this.voInfo.setValueReadonly('authorizationExpirationDate', true);
    _this.voInfo.setValueReadonly('archiveFileType', true);
    _this.voInfo.setValue('archiveFileType', '0');
    // if(_this.voInfo.getValue('archiveFileType')==undefined ||_this.voInfo.getValue('archiveFileType')==null){
    //   _this.voInfo.setValue('archiveFileType', '0');
    // }
  }
  _this.voInfo.setItemBottomTip('queryReason','请正确选择征信查询原因，避免引发客户异议');
};

const idNoOnchange=(valueType) =>{
  if(valueType==='document_type26'){
    // 中征码
    _this.voInfo.setValueReadonly('idNo', false);
    // 调接口获取对应中征码 反显
    _this.voInfo.invoke('middleSignCodeInit',{..._this.voInfo.getData()}).then((res) => {
      _this.voInfo.setValue('idNo',res)
      nextTick(()=>{
        _this.voInfo.validateItem('idNo')
      })
    })
  }else if(valueType==='document_type16'){
    _this.voInfo.invoke('middleSignCodeInit',{..._this.voInfo.getData()}).then((res) => {
      _this.voInfo.setValue('idNo',res)
    })
    _this.voInfo.setValueReadonly('idNo', true);
    _this.voInfo.setValue('idNo',_this.idNoOne);
  }else{
    _this.voInfo.setValueReadonly('idNo', true);
    _this.voInfo.setValue('idNo',_this.idNoOne);
  }
}

const custTypeChange = (value) =>{
  // 法人客户
  const queryReason = _this.voInfo.getValue('queryReason');
  if(value===1){
    _this.voInfo.setValueReadonly('idType', false);
    _this.voInfo.setItemDict('queryReason',()=>{
      return _this.dictItems.filter(item => ['preLoan', 'affterLoan', 'associate', 'guarantee'].contains(item.code));
    })
    _this.voInfo.setItemDict('idType',()=>{
      return _this.idTypeDictItems.filter(item => ['document_type16', 'document_type26'].contains(item.code));
    })
    const idType = _this.voInfo.getValue('idType');
    if (idType !== 'document_type16' && idType !== 'document_type26') {
      _this.voInfo.setValue('idType','document_type16')
    }
    if (!queryReason) {
      _this.voInfo.setValue('queryReason','preLoan')
    }
    if (!queryReason || ['financing', 'guaranteeQualify', 'creditReview', 'headCreditReview'].contains(queryReason)) {
      _this.voInfo.setValue('queryReason','preLoan')
    }
    if(taskDefKey ==='manager_21'||taskDefKey ==='manager_22'|taskDefKey ==='manager_24'){
      _this.voInfo.setValue('queryReason','affterLoan')
    }
  }else if(value===2){
    // 自然人客户
    _this.voInfo.setValueReadonly('idType', true);
    _this.voInfo.setItemDict('idType',()=>{
      return _this.idTypeDictItems.filter(item => !['document_type16', 'document_type26'].contains(item.code));
    })
    _this.voInfo.setItemDict('queryReason',()=>{
      return _this.dictItems.filter(item => !['preLoan', 'affterLoan', 'associate', 'guarantee'].contains(item.code));
    })
    if (!queryReason) {
      _this.voInfo.setValue('queryReason','creditReview')
    }
    if (!queryReason || ['preLoan', 'associate', 'guarantee'].contains(queryReason)) {
      _this.voInfo.setValue('queryReason','creditReview')
    }
  }
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
}

const save = (data) =>{
  const param = {"applyId":props.applyId,'object':data};
  return _this.voInfo.saveData(undefined,param)
};

const appendModalInput = () => {
  return <DataTablePicker
      dataFormId="customer-CustInfoSelectedList"
      contextPath={'cust'}
      showPagination={false}
      params={{
        taskDefKey : props.taskDefKey
      }}
      pageSize={999}
      title= '请选择客户'
      onOk={(e, row) => {
        if (props.taskDefKey !== 'manager_21' && (row.authorizationStartDate === '' || row.authorizationStartDate === null || row.authorizationStartDate === undefined
            || row.authorizationExpirationDate === '' || row.authorizationExpirationDate === null || row.authorizationExpirationDate === undefined)){
          _this.$Modal.error({
            title: "提交失败",
            content:row.custName+'无有效期内且生效征信授权书'
          });
        }else {
          _this.idNoOne = row.idNo
          _this.voInfo.setData({
            idType: row.idType,
            idNo: row.idNo,
            custName: row.custName,
            custId: row.custId,
            custType: row.custType,
            signMethod: row.signMethod,
            authorizationStartDate: row.authorizationStartDate,
            authorizationExpirationDate: row.authorizationExpirationDate,
            lastQueryReason: row.lastQueryReason,
            lastQueryDate: row.lastQueryDate,
            lastApprover: row.lastApprover,
            companyEntity: row.companyEntity,
          });
        }
      }}/>;
}
const render = () => {
  return (
    <div>
       <DetailInfo
          dataFormId="customer-CreditInquirerDetailAddInfo"
          formReady={formReady}
          dataReady={dataReady}
          params = {{creditInquirerId : props?.creditInquirerObject?.creditInquirerId ||null
          }}
          contextPath={'cust'}
      />
    </div>
  )
}
defineExpose({
  save
})
</script>

<style lang="less">
</style>
