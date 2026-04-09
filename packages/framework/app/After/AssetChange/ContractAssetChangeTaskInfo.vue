<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractAssetChangeBaseInfo from './ContractAssetChangeBaseInfo';
import ContractAssetChangeChangeOption from './ContractAssetChangeChangeOption';
const props = defineProps(['param', 'readOnly', 'isHistTaskPage']);

const _this = getCurrentInstance().proxy;

const attrs = useAttrs()

const changeBaseInfoRef = ref();

const changeOptionRef = ref();
const handleSaveWithoutValidate = (t) => {
  const otherRef = changeOptionRef.value.contractAssetChangeOtherInfoRef; // 其他信息
  const conInfoRef = changeOptionRef.value.contractAssetChangeConInfoRef; // 商务条款变更
  const afterConInfoRef = conInfoRef && conInfoRef.contractAssetChangeAfterConInfoRef; // 商务条款变更 变更后商务条款
  // const leaseDateRef = changeOptionRef.value.contractAssetLeaseDateChangeRef; // 起租日变更
  // const startDateChangeRef = leaseDateRef && leaseDateRef.contractAssetChangeStartDateChangeInfoRef; // 起租日变更 起租日信息
  // const rentPlanRef = changeOptionRef.value.contractAssetRentPlanChangeRef; // 租金计划变更
  // const afterConditionRef = rentPlanRef && rentPlanRef.contractAssetChangeAfterConditionInfoRef; // 租金计划变更 变更后租赁条件
  // const termChangeRef = rentPlanRef && rentPlanRef.contractAssetTermChangeInfoRef; // 租金计划变更 变更信息
  // const afterRentListRef = rentPlanRef && rentPlanRef.contractAssetChangeAfterRentListRef; // 租金计划变更 变更后租金计划
  const agreementInfoRef = changeOptionRef.value.contractAssetChangeAgreementInfoRef; // 变更选项 合同变更协议 是否标准合同
  return Promise.all([
    changeBaseInfoRef.value._this.voInfo.saveWithoutValidate(), // 基本信息
    changeOptionRef.value._this.voInfo.saveWithoutValidate(), // 变更选项
    otherRef && otherRef._this.voInfo.saveWithoutValidate(),
    afterConInfoRef && afterConInfoRef._this.voInfo.saveWithoutValidate(),
    agreementInfoRef && agreementInfoRef._this.voList.saveWithoutValidate()
  ]).then((res) => {
    console.log(res);
    if (!t) _this.$Message.success('保存成功');
    changeBaseInfoRef.value._this.voInfo && changeBaseInfoRef.value._this.voInfo.refresh();
  }).catch((error) => {
    console.log(error);
  });
}

const handleSave = () => {
  return new Promise((resolve, reject) => {
    const otherRef = changeOptionRef.value.contractAssetChangeOtherInfoRef; // 其他信息
    const conInfoRef = changeOptionRef.value.contractAssetChangeConInfoRef; // 商务条款变更
    const afterConInfoRef = conInfoRef && conInfoRef.contractAssetChangeAfterConInfoRef; // 商务条款变更 变更后商务条款
    const leaseDateRef = changeOptionRef.value.contractAssetLeaseDateChangeRef; // 起租日变更
    const startDateChangeRef = leaseDateRef && leaseDateRef.contractAssetChangeStartDateChangeInfoRef; // 起租日变更 起租日信息
    const rentPlanRef = changeOptionRef.value.contractAssetRentPlanChangeRef; // 租金计划变更
    const afterConditionRef = rentPlanRef && rentPlanRef.contractAssetChangeAfterConditionInfoRef; // 租金计划变更 变更后租赁条件
    const termChangeRef = rentPlanRef && rentPlanRef.contractAssetTermChangeInfoRef; // 租金计划变更 变更信息
    const afterRentListRef = rentPlanRef && rentPlanRef.contractAssetChangeAfterRentListRef; // 租金计划变更 变更后租金计划
    const agreementInfoRef = changeOptionRef.value.contractAssetChangeAgreementInfoRef; // 变更选项 合同变更协议 是否标准合同
    Promise.all([
      changeBaseInfoRef.value._this.voInfo.saveData(), // 基本信息
      changeOptionRef.value._this.voInfo.saveData(), // 变更选项
      otherRef && otherRef._this.voInfo.saveData(), // 其他信息
      afterConInfoRef && afterConInfoRef._this.voInfo.saveData(), // 商务条款变更 变更后商务条款
      termChangeRef && termChangeRef._this.voInfo.saveData(), // 租金计划变更 变更信息
      agreementInfoRef && agreementInfoRef._this.voList.saveData()
    ]).then((res) => {
      changeOptionRef.value._this.voInfo.validate(error=>{
        if(!error) {
          let startDateValidateSuccess = false;
          let afterConditionValidateSuccess = false;
          startDateChangeRef && startDateChangeRef._this.voInfo.validate(error=>{
            if(!error) {
              startDateValidateSuccess = true;
              startDateValidateSuccess && resolve && resolve();
            } else {
              _this.$Message.error('“起租日变更”中必输项未填写，请检查！');
            }
          });
          afterConditionRef && afterConditionRef._this.voInfo.validate(error=>{
            if(!error) {
              afterConditionValidateSuccess = true;
              afterConditionValidateSuccess && resolve && resolve();
            } else {
              _this.$Message.error('“租金计划变更”中必输项未填写，请检查！');
            }
          });
          (!startDateChangeRef && !afterConditionRef) && resolve && resolve();
        }
      });
    }).catch((error) => {
      let titleName = '';
      console.log(error);
      if (Object.keys(error.values).includes('otherContentAfter')) titleName = '“' +'其他变更' + '”中';
      if (Object.keys(error.values).includes('remainTerm')) titleName = '“' +'租金计划变更' + '”中变更信息';
      if (Object.keys(error.values).includes('isStandardContract')) titleName = '“' +'合同变更协议' + '”中';
      _this.$Message.error(titleName + error.message);
    });
  });
}

const getParams = () => {
  const flowIdV = changeBaseInfoRef.value._this.voInfo.getValue('flowId'); // 流程编号
  const leaseDateRef = changeOptionRef.value.contractAssetLeaseDateChangeRef; // 起租日变更
  const startDateChangeRef = leaseDateRef && leaseDateRef.contractAssetChangeStartDateChangeInfoRef; // 起租日变更 起租日信息
  const rentPlanRef = changeOptionRef.value.contractAssetRentPlanChangeRef; // 租金计划变更
  const afterConditionRef = rentPlanRef && rentPlanRef.contractAssetChangeAfterConditionInfoRef; // 租金计划变更 变更后租赁条件
  const termChangeRef = rentPlanRef && rentPlanRef.contractAssetTermChangeInfoRef; // 租金计划变更 变更信息
  const actualControllerId = changeBaseInfoRef.value._this.voInfo.getValue('actualControllerId'); // 变更后实控人ID
  const actualController = changeBaseInfoRef.value._this.voInfo.getValue('actualController'); // 变更后的实控人
  const custId = changeBaseInfoRef.value._this.voInfo.getValue('custId'); // 变更后承租人ID
  const custName = changeBaseInfoRef.value._this.voInfo.getValue('custName'); // 变更后承租人
  const sDate = {};
  const actualStartDateV = startDateChangeRef && startDateChangeRef._this.voInfo.getValue('actualStartDate'); // 变更后起租日
  if (actualStartDateV) {
    sDate.actualStartDate = actualStartDateV;
  }
  const d = {
    ...{actualControllerId, actualController, custId, custName}, // 基本信息
    ...afterConditionRef && afterConditionRef._this.voInfo.getData(),
    ...termChangeRef && termChangeRef._this.voInfo.getData(),
    businessId:changeOptionRef.value._this.voInfo.getValue('businessId'),
    changeContent:changeOptionRef.value._this.voInfo.getValue('changeContent'),
    newContractApplyId: props.param.newContractApplyId,
    contractApplyId: props.param.contractApplyId,
    taskDefKey: props.param.workflowTask.taskDefKey,
    flowId:flowIdV,
    ...sDate
  };
  Object.keys(d).forEach(k => {
    if (d[k] === undefined || d[k] === null) d[k] = '';
  });
  return d
}
const render = () => {
  return (
    <div class="contractAssetChangeTaskInfo">
      <ContractAssetChangeBaseInfo
        ref={changeBaseInfoRef}
        changeOptionRef={changeOptionRef}
        readOnly={props.readOnly}
        contractApplyId={props.param.contractApplyId}
        newContractApplyId={props.param.newContractApplyId} />
      <ContractAssetChangeChangeOption
        ref={changeOptionRef}
        readOnly={props.readOnly}
        isHistTaskPage={props.isHistTaskPage}
        baseInfoRef={changeBaseInfoRef}
        contractApplyId={props.param.contractApplyId}
        newContractApplyId={props.param.newContractApplyId}
        businessId={props.param.businessId}
        param={props.param}
        getSubRegionComponent={attrs.getSubRegionComponent}
        saveWithoutValidate={handleSaveWithoutValidate}
      />
    </div>
  )
}

defineExpose({
  handleSaveWithoutValidate,
  handleSave,
  getParams,
  props,
  changeOptionRef
})
</script>
