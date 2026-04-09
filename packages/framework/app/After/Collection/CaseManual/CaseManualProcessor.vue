<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";

const props = defineProps(["param"]);

const _this = getCurrentInstance().proxy;


_this.resourceUrl = `/workflow/resource/taskResource/${props.param.record.taskId}`;
_this.summaryUrl = `/workflow/query/workflowTask/${props.param.record.taskId}`;
_this.feedbackStatusUrl = `/workflow/process/feedbackStatus/?taskId=${props.param.record.taskId}`;

const ready = (processor) => {
  _this.processor = processor;

}

const saveData = (processor, param) => {

  const caseManualFollow = _this.processor.getSubRegionComponent("CaseManualFollow");
  caseManualFollow.saveData();

};
const submitData = (processor, param) => {
  let isCheck = false;
  const caseManualFollow = _this.processor.getSubRegionComponent("CaseManualFollow");
  let selectData = caseManualFollow.getSelectData();
  if (!selectData || selectData.length == 0) {
    _this.$Message.error("请添加数据！");
    return
  } else {
    // 检查数据状态为
    selectData.forEach(item => {
      if (item.verificationStatus == 'Verificationed' || item.overdueRent <= 0) {
        isCheck = true;
      }
    });
  }
  if (isCheck) {
    _this.$Message.error("请删除租金状态已核销或者逾期金额为0的数据！");
    return
  }
  _this.$rest.get('/collection/case/checkCaseManual', {
    "procId": props.param.record.procInstId
  }, null, 'after').then((res) => {
    if (res) {
      _this.$Message.error(res);
    } else {
      caseManualFollow.submitData(()=>{
        TaskResolve.commit(param);
      });
    }
  }).catch(e => {
    _this.$Notify.error(e.message);
  });

}

const refresh = () => {
  const CaseManualFollow = _this.processor.getSubRegionComponent("CaseManualFollow");
  CaseManualFollow.refresh();
}

const buttonClick = (btn) => {
  const processor = _this.processor;

  const CaseManualProcessor = {
    saveData,
    submitData
  }
  const comment = _this.processor.getComment();
  let param = props.param;
  param = {
    ...param,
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
const render = () => { 
  return <WorkflowTaskProcessor showSignComment={false} showReqNo={true} buttonClick={buttonClick} ready={ready} param={props.param} resourceUrl={_this.resourceUrl} summaryUrl={_this.summaryUrl}
    feedbackStatusUrl={_this.feedbackStatusUrl}  />;
}
defineExpose({
  saveData,
  submitData
})
</script>
