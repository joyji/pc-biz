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
  const collApplyFollow = _this.processor.getSubRegionComponent("CollApplyFollow");
  collApplyFollow.saveData();

};
const submitData = (processor, param) => {
  const collApplyFollow = _this.processor.getSubRegionComponent("CollApplyFollow");
  let selectData = collApplyFollow.getSelectData();
  if (!selectData || selectData.length == 0) {
    _this.$Message.error("请添加数据！");
    return
  }
  let isCheck = false;
  // 检查数据状态为
  selectData.forEach(item => {
    if (!item.planCollDate) {
      isCheck = true;
    }
  });
  if (isCheck) {
    _this.$Message.error("请设置计划催收日期！");
    return;
  }
  TaskResolve.commit(param);
}

const refresh = () => {
  const collApplyFollow = _this.processor.getSubRegionComponent("CollApplyFollow");
  collApplyFollow.refresh();
}

const buttonClick = (btn) => {
  const processor = _this.processor;

  const CollApplyProcess = {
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
