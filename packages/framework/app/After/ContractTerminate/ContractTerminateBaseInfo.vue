<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractSettlementPlan from './BaseInfo/ContractSettlementPlan';
import ContractTerminateResultInfo from './BaseInfo/ContractTerminateResultInfo';
import ContractTerminatePlanList from './BaseInfo/ContractTerminatePlanList';
import ContractTerminateChangeAgreement from './BaseInfo/ContractTerminateChangeAgreement';

const _this = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'readOnly', 'isHistTaskPage']);

const attrs = useAttrs();

const state = reactive({});

const contractTerminatePlanListRef = ref();

const contractTerminateResultInfoRef = ref();

const contractSettlementPlanRef = ref();

const contractTerminateBaseInfoRef = ref();

const contractTerminateChangeAgreementRef = ref();

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  // 还款主体 详情
  _this.voInfo.setItemTemplate('repaymentCustName', (text, record, i) => {
    return <a onClick={() => toRepaymentCustNameDetail()}>{text}</a>;
  });
  // 业务合同编号 详情
  _this.voInfo.setItemTemplate('contractNo', (text, record, i) => {
    return <a onClick={() => toContractDetail()}>{text}</a>;
  });
}

const dataReady = (voInfo) => {
  const bizForm = _this.voInfo.getValue('bizForm');
  // 变更协议中getContractList函数
  contractTerminateChangeAgreementRef.value && contractTerminateChangeAgreementRef?.value?.getContractList('',bizForm);
  // 变更协议 中的 合同信息模版中的 baseReady 函数
  contractTerminateChangeAgreementRef.value && contractTerminateChangeAgreementRef.value?.signListRef?.baseReady();
  // 变更协议 中的 用印模版中的 baseReady 函数
  contractTerminateChangeAgreementRef.value && contractTerminateChangeAgreementRef.value?.sealListRef?.baseReady();
}

// 合同详情
const toContractDetail = () => {
  _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
    contractApplyId: _this.voInfo.getValue('processStatus') === 'finished' ? props.param.newContractApplyId : props.param.contractApplyId,
    contractStage: '1',
    contractId: _this.voInfo.getValue('contractId'),
    supplierId: _this.voInfo.getValue('supplierId'),
    projNo: _this.voInfo.getValue('projNo'),
  });
}

const toRepaymentCustNameDetail = () => {
  // 客户分类 法人：CUST_INFO_COMPANY 自然人：CUST_INFO_PERSON
  const custType = _this.voInfo.getValue('repaymentCustType');
  // 客户名称
  const custName = _this.voInfo.getValue('repaymentCustName');
  // 客户名称 id
  const custId = _this.voInfo.getValue('repaymentCustId');
  // 客户code
  const custCode = _this.voInfo.getValue('repaymentCustCode');
  if (custType === 'CUST_INFO_PERSON') {
    // 自然人
    _this.$flexTabs.open(custName, 'Cust/CustomerMana/Individual/IndividualInfo', {
      id: custId,
      readOnly: true
    })
  } else {
    // 法人
    _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/EnterpriseList/EnterpriseInfo', {
      id: custId,
      readOnly: true
    })
  }
}

const handleSaveWithoutValidate = (t) => {
  Promise.all([
    contractSettlementPlanRef.value._this.voInfo.saveWithoutValidate(),
    contractTerminateChangeAgreementRef.value._this.voList.saveWithoutValidate()
  ]).then((res) => {
    console.log(res);
    if (!t) _this.$Message.success('保存成功');
  }).catch((error) => {
    console.log(error);
    _this.$Message.error(error.message);
  });
}

const handleSave = () => {
  return new Promise((resolve, reject) => {
    Promise.all([
      contractSettlementPlanRef.value._this.voInfo.saveData(),
      contractTerminateChangeAgreementRef.value._this.voList.saveData(),
    ]).then((res) => {
      resolve && resolve();
    }).catch((error) => {
      console.log(error);
      _this.$Message.error(error.message);
    });
  })
}


const getParams = () => {
  return {
    taskDefKey: props.param.workflowTask.taskDefKey,
    flowId:_this.voInfo.getValue('flowId'),
    terminateDate:contractSettlementPlanRef.value._this.voInfo.contractSettlementPlanRef,
    businessId:_this.voInfo.getValue('businessId'),
    newContractApplyId: props.param.newContractApplyId,
    contractApplyId: props.param.contractApplyId
  }
}

const render = () => {
  return (
    <div class="contractTerminateBaseInfo">
      <Fieldset legend={'合同基本信息'} showArrow={true}>
        <DetailInfo
          dataFormId="terminate-ContractTerminateBaseInfo"
          businessId={props.param.businessId}
          params={{ businessId: props.param.businessId }}
          formReady={formReady}
          dataReady={dataReady}
          contextPath="after"
          reading={props.readOnly}
          ref={contractTerminateBaseInfoRef}
        />
      </Fieldset>
      <Fieldset legend={'终止方案'} showArrow={true}>
        <ContractSettlementPlan
          ref={contractSettlementPlanRef}
          businessId={props.param.businessId}
          readOnly={props.readOnly}
          changeAgreementRef={contractTerminateChangeAgreementRef}
          isHistTaskPage={props.isHistTaskPage}
          param={{
            businessId: props.param.businessId,
            newContractApplyId: props.param.newContractApplyId,
            contractApplyId: props.param.contractApplyId,
            planListRef: contractTerminatePlanListRef,
            resultInfoRef: contractTerminateResultInfoRef,
            getSubRegionComponent: attrs.getSubRegionComponent
          }}
        />
        <ContractTerminateResultInfo ref={contractTerminateResultInfoRef} businessId={props.param.businessId} settlementPlanRef={contractSettlementPlanRef} isHistTaskPage={props.isHistTaskPage} />
        <ContractTerminatePlanList baseThis={_this} getSubRegionComponent={attrs.getSubRegionComponent} readOnly={props.readOnly} ref={contractTerminatePlanListRef} newContractApplyId={props.param.newContractApplyId} />
      </Fieldset>
      <Fieldset legend={'变更协议'} showArrow={true}>
        <ContractTerminateChangeAgreement saveWithoutValidate={handleSaveWithoutValidate} 
          ref={contractTerminateChangeAgreementRef} baseThis={_this} 
          businessId={props.param.businessId} param={props.param} 
          readOnly={props.readOnly} settlementPlanRef={contractSettlementPlanRef}
          isHistTaskPage={props.isHistTaskPage} />
      </Fieldset>
    </div>
  )
}

defineExpose({
  handleSaveWithoutValidate,
  handleSave,
  getParams,
  contractSettlementPlanRef,
  contractTerminatePlanListRef,
  props
})
</script>
