<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';
import {Button} from '@amix/components'

const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;

const state = reactive({});

const ready = (processor) => {
  _this.processor = processor;
}

const saveWithoutValidate = (processor, param) => {
  let saveList = [];

  const applyInfo = processor.getSubRegionComponent('SRPayApplyInfo');
  if (applyInfo) {
    saveList.push(applyInfo.saveWithoutValidate());
  }
  const applyCreditInfo = processor.getSubRegionComponent('SRPayApplyCreditInfo');
  if (applyCreditInfo) {
    saveList.push(applyCreditInfo.saveWithoutValidate());
  }

  const reviewConclusionInfo = processor.getSubRegionComponent('SRPayApplyReviewConclusionInfo');//评审结论表
  if (reviewConclusionInfo) {
    saveList.push(reviewConclusionInfo.saveWithoutValidate());
  }

  const RiskInfoPage = processor.getSubRegionComponent("SRRiskPage");
  if (RiskInfoPage) {
    if (["PayApplyFlow_06", "PayApplyFlow_16"].contains(param.workflowTask.taskDefKey)) {
      RiskInfoPage.tempSave();
    }
  }


  Promise.all(saveList).then(ret => {
    _this.$Message.success('保存成功！');
  }).catch(error => {
    _this.$Message.error(error.message || '保存失败');
  })
}

const saveAndCommit = (processor, param) => {
  let saveList = [];
  const applyInfo = processor.getSubRegionComponent('SRPayApplyInfo');
  const applyCreditInfo = processor.getSubRegionComponent('SRPayApplyCreditInfo');
  const reviewConclusionInfo = processor.getSubRegionComponent('SRPayApplyReviewConclusionInfo');// 评审结论表

  const RiskInfoPage = processor.getSubRegionComponent("SRRiskPage");
  if (RiskInfoPage) {
    RiskInfoPage.checkRiskInfo(async () => {
      if (["PayApplyFlow_06", "PayApplyFlow_16"].contains(param.workflowTask.taskDefKey)) {
        await RiskInfoPage.tempSave(true);
        RiskInfoPage.refresh();
      }
      if (applyInfo) {
        saveList.push(applyInfo.saveData());
      }
      if (applyCreditInfo) {
        saveList.push(applyCreditInfo.saveData());
      }
      if (reviewConclusionInfo) {
        saveList.push(reviewConclusionInfo.saveData());
      }
      Promise.all(saveList).then((ret) => {
        if (ret) {
          customizeCommit(processor, param);
        } else {
          return false;
        }
      }).catch((error) => {
        _this.$Message.error(error.message || '保存失败');
      });
    })
  } else {
    if (applyInfo) {
      saveList.push(applyInfo.saveData());
    }
    if (applyCreditInfo) {
      saveList.push(applyCreditInfo.saveData());
    }
    if (reviewConclusionInfo) {
      saveList.push(reviewConclusionInfo.saveData());
    }
    Promise.all(saveList).then((ret) => {
      if (ret) {
        customizeCommit(processor, param);
      } else {
        return false;
      }
    }).catch((error) => {
      _this.$Message.error(error.message || '保存失败');
    });
  }
}

const customizeCommit = (processor, param) => {
  let pageParam = param.workflowTask.workflowProc.pageParam
  const paramsObj = {
    params: {
      "payId": pageParam.payId,
      "contractId": pageParam.contractId,
      "stage": pageParam.stage,
      "taskDefKey": param.workflowTask.taskDefKey
    },
    code: 'FinancingPayApply',
    detcFilter: (detcList) => detectorFilter(detcList, param.workflowTask.taskDefKey),
    customEvent:[
      {
        code:'80',
        element:<Button type="primary" onClick={()=>remove(detectorModal)}>黑名单移除</Button>
      }
    ]
  };
  let detectorModal = processor.openDetector(paramsObj, () => {
    detectorModal.close();
    TaskResolve.commit(param);
  });
}

const remove = (modal) =>{
  modal.close()
  _this.$flexTabs.open('黑名单管理', 'Cust/CustomerMana/BlackList');
}

const detectorFilter = (items, taskDefKey) => {
  const roles = _this.$cache.getUser().roles;

  //验货前付款额度校验：商务岗(01发起岗、02商务经办A、05商务B)
  //无发票付款额度校验：商务岗(01发起岗、02商务经办A、05商务B)
  //投放检查:商务岗（01发起岗、02商务经办A、05商务B）
  //支付信息检查:商务岗（01发起岗、02商务经办A、05商务B）
  //额度管控：商务岗(01发起岗、02商务经办A、05商务B)
  //中征码校验：商务岗(01发起岗、02商务经办A、05商务B)
  if (taskDefKey !== 'PayApplyFlow_00' && taskDefKey !== 'PayApplyFlow_02' && taskDefKey !== 'PayApplyFlow_05') {
    items = items.filter(item => item.itemCode !== 'AdvancePaymentLimitCheck')
        .filter(item => item.itemCode !== 'InvoicelessPaymentLimitCheck')
        .filter(item => item.itemCode !== 'MiddleSignCodeCheck')
        .filter(item => item.itemCode !== 'LoanCheck')
        .filter(item => item.itemCode !== 'PaymentInformationCheck')
        .filter(item => item.itemCode !== 'LimitControlCheck');
  }

  //投放检查:首岗不校验
  //支付信息检查:首岗不校验
  if (taskDefKey === 'PayApplyFlow_00') {
    items = items.filter(item => item.itemCode !== 'LoanCheck')
        .filter(item => item.itemCode !== 'PaymentInformationCheck');
  }

  //附件检查:02商务经办A
  if ((taskDefKey !== 'PayApplyFlow_00' && taskDefKey !== 'PayApplyFlow_02') ||
      (taskDefKey === 'PayApplyFlow_00' && !roles.map(role => role.id).includes('R0510') &&
          !roles.map(role => role.id).includes('R0511') && !roles.map(role => role.id).includes('R0512'))) {
    items = items.filter(item => item.itemCode !== 'AttachmentCheck');
  }
  //对方账户信息校验
  if (taskDefKey !== 'PayApplyFlow_00' && taskDefKey !== 'PayApplyFlow_02' && taskDefKey !== 'PayApplyFlow_05') {
    items = items.filter(item => item.itemCode !== 'CounterAccountCheck');
  }
  //前期款核销:01项目经理/01-1业务支持/商务岗(02商务经办A、05商务B)/03项目经理
  //项目授信有效期：01项目经理/01-1业务支持/商务岗(02商务经办A、05商务B)/ 03项目经理
  //逾期合同校验：01项目经理/01-1业务支持/商务岗(02商务经办A、05商务B)/ 03项目经理
  if (taskDefKey !== 'PayApplyFlow_00' && taskDefKey !== 'PayApplyFlow_01' && taskDefKey !== 'PayApplyFlow_01-1' && taskDefKey !== 'PayApplyFlow_02' && taskDefKey !== 'PayApplyFlow_05' && taskDefKey !== 'PayApplyFlow_03') {
    items = items.filter(item => item.itemCode !== 'PrePaymentsVerificationCheck')
      .filter(item => item.itemCode !== 'ProjectManageCreditLimitCheck')
      .filter(item => item.itemCode !== 'OverdueContractCheck');
  }
  //供应商授信有效期：商务岗(02商务经办A、05商务B)/信审经办岗（04、06、16）
  if (taskDefKey !== 'PayApplyFlow_02' && taskDefKey !== 'PayApplyFlow_05' && taskDefKey !== 'PayApplyFlow_04' && taskDefKey !== 'PayApplyFlow_06' && taskDefKey !== 'PayApplyFlow_16') {
    items = items.filter(item => item.itemCode !== 'SupplierCreditLimitCheck1');
  }
  if (taskDefKey !== 'PayApplyFlow_06' && taskDefKey !== 'PayApplyFlow_16') {
    items = items.filter(item => item.itemCode !== 'RiskModelEffectValidate' );
  }
  return items;
}

const buttonClick = (btn, params) => {
  const processor = _this.processor;
  const PayApplyProcessor = { saveAndCommit, saveWithoutValidate, customizeCommit };
  const { refresh } = props;
  let comment = _this.processor.getComment()
  let param = props.param;
  param = {
    ...param,
    ...params,
    comment,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    common: _this.processor,
    callBack: () => {
      _this.$flexTabs.close(param.__id);
      param.preId && _this.$refresh(props.param.preId);
    },
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}

const render = () => {
  return (
    <WorkflowTaskProcessor
      buttonClick={buttonClick}
      ready={ready}
      param={props.param}
    />
  )
}
</script>
