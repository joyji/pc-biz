<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../appframe/Common/Workflow/TaskProcess/TaskResolve';

const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;

_this.resourceUrl = `/workflow/resource/taskResource/${props.param.record.taskId}`;

_this.summaryUrl = `/workflow/query/workflowTask/${props.param.record.taskId}`;

_this.feedbackStatusUrl = `/workflow/process/feedbackStatus/?taskId=${props.param.record.taskId}`;

const ready = (processor) => {
  _this.processor = processor;
}

const handleSave = (processor, param) => {
  const contractAssetChangeTaskInfo = _this.processor.getSubRegionComponent('ContractAssetChangeTaskInfo');
  if (contractAssetChangeTaskInfo) contractAssetChangeTaskInfo.handleSaveWithoutValidate();
}

const handleSaveSubmit = (processor, param) => {

  // 获取前端流程资源 After/AssetChange/ContractAssetChangeTaskInfo
  const contractAssetChangeTaskInfo = _this.processor.getSubRegionComponent('ContractAssetChangeTaskInfo');
  if (contractAssetChangeTaskInfo) {
    contractAssetChangeTaskInfo.handleSave().then(data => {
      const rentPlanChangeRef = contractAssetChangeTaskInfo.changeOptionRef.contractAssetRentPlanChangeRef;
      const afterRentListVoInfo = rentPlanChangeRef && rentPlanChangeRef.contractAssetChangeAfterRentListRef._this.voInfo;
      const d = afterRentListVoInfo && afterRentListVoInfo.getData();
      if (contractAssetChangeTaskInfo.props.readOnly) {
        const taskDefKey = contractAssetChangeTaskInfo.props.param.workflowTask.taskDefKey;
        const contractVoList = contractAssetChangeTaskInfo.changeOptionRef?.contractAssetChangeAgreementInfoRef?.signListRef?.documentListRef.insThis?.voList;
        contractVoList?.getAllData().then((d) => {
          const contractD = d.dataList;
          if (taskDefKey=== 'ContractAssetChange14') {
            submitAndOpenDetectorCode('AssetChangeBusinessDectector', contractAssetChangeTaskInfo, processor, param);
          } else if (taskDefKey === 'ContractAssetChange04' || taskDefKey === 'ContractAssetChange04_2' || taskDefKey === 'ContractAssetChange06' || taskDefKey === 'ContractAssetChange06_2') {
            submitAndOpenDetectorCode('AssetChangeCreditDetector', contractAssetChangeTaskInfo, processor, param);
          }else if (taskDefKey=== 'ContractAssetChange15') {
            // 存在签约通道为'线下'的 确认用印清单，15节点提交的时候需要强控生成用印密钥
            const hasItem = contractD.filter(item => item.onlineSigning !== 'Y');
            const sealListVoList = contractAssetChangeTaskInfo.changeOptionRef?.contractAssetChangeAgreementInfoRef?.sealListRef?._this?.voList;
            sealListVoList?.getAllData().then((s) => {
              const sealListD = s.dataList;
              const noCodeList = sealListD.filter(item => !item.sealCode);
              const preSubmitedCount = contractD.filter(item => item.onlineSigning === 'Y' && item.signStatus == 'INIT');
              if(preSubmitedCount.length > 0){
                _this.$Message.error('存在未推送的线上签约合同，请检查');
                return;
              }
              // 生成合同中“线上-e签宝”的客户是否签毕≠是 (签毕：thirdSignCount>0&&thirdSignCount===thirdCompleteCount)
              const hasItemYC = contractD.filter(item => item.onlineSigning === 'Y' && item.signStatus !== 'CANCELED' && (item.thirdSignCount > 0 && item.thirdSignCount !== item.thirdCompleteCount));
              if (hasItem.length && (noCodeList.length || !sealListD.length)) {
                // _this.$Message.error('用印码未生成，请检查！');
                _this.$Modal.confirm({
                  title: '提交确认',
                  content: '用印码未生成，请检查！',
                  okText: '确认提交',
                  cancelText: '取消提交',
                  onOk: () => {
                    TaskResolve.commit(param);
                  },
                  onCancel: () => {
                  },
                });
              } else if (hasItemYC.length) {
                _this.$Message.error('客户未完成签约，请检查！');
              } else {
                TaskResolve.commit(param);
                modal.close();
              }
            });
          } else {
            // 页面只读触发
            TaskResolve.commit(param);
            modal.close();
          }
        });
      } else {
        // 页面可编辑触发
        // 有选择租金计划变更
        afterRentListVoInfo && _this.$rest.post(`/assetchange/checkLactRepaymentScheduleHist`, {
          newContractApplyId: contractAssetChangeTaskInfo.props.param.newContractApplyId,
          repaymentScheduleHistReqDtos: d
        }, null, 'after')
          .then(res => {
            if (res.code === '00000000') {
              if (res.data) {
                const paramsObj = {
                  code: 'AssetChangeInclusiveDectector',
                  params: contractAssetChangeTaskInfo.getParams()
                };
                const modal = processor.openDetector(paramsObj, () => {
                  TaskResolve.commit(param);
                  modal.close()
                });
              } else {
                _this.$Message.error('请进行租金测算！');
              }
            } else {
              _this.$Message.error(res.msg);
            }
          })
          .catch(error => {
            // 处理异常
            console.log('getDiySignOrder error:', error);
          });
        if (!afterRentListVoInfo) {
          const paramsObj = {
            code: 'AssetChangeInclusiveDectector',
            params: contractAssetChangeTaskInfo.getParams()
          };
          const modal = processor.openDetector(paramsObj, () => {
            TaskResolve.commit(param);
            modal.close()
          });
        }
      }
    });
  }
}

const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const ContractAssetChangeProcessor = {
    handleSave,
    handleSaveSubmit
  };
  const comment = _this.processor.getComment()
  let param = props.param;
  param = {
    ...param,
    ...jsonData,
    comment,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    common: _this.processor,
    callBack: () => {
      _this.$flexTabs.close(param.__id);
      param.preId && _this.$refresh(props.param.preId);
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}

// 风险探测
const submitAndOpenDetectorCode = (detectorCode, contractAssetChangeTaskInfo, processor, param) => {
  const paramsObj = {
    code: detectorCode,
    params: contractAssetChangeTaskInfo.getParams()
  };
  const modal = processor.openDetector(paramsObj, () => {
    TaskResolve.commit(param);
    modal.close()
  });
}

const render = () => {
  return (
    <WorkflowTaskProcessor
      buttonClick={buttonClick}
      ready={ready}
      param={props.param}
      resourceUrl={_this.resourceUrl}
      summaryUrl={_this.summaryUrl}
      feedbackStatusUrl={_this.feedbackStatusUrl}
    />
  );
}

defineExpose({
  handleSave,
  handleSaveSubmit
})
</script>
