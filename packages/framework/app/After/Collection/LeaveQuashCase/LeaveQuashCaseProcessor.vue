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


const commit = (processor, param) => {
  const leaveQuashCaseFollow = _this.processor.getSubRegionComponent("LeaveQuashCaseFollow")
  leaveQuashCaseFollow.saveAll().then((err) => {
    _this.$rest.post('/collection/case/checkLeaveQuashCaseFlow', {
      procId: props.param.record.procId
    }, null, 'after').then(() => {
      TaskResolve.commit(param);
    }).catch(e => {
      _this.$Message.error(e.message);
    });
  })
}

const save = (processor, param) =>{
  const leaveQuashCaseFollow = _this.processor.getSubRegionComponent("LeaveQuashCaseFollow")
  leaveQuashCaseFollow.saveAll()
}
const buttonClick = (btn) => {
  const processor = _this.processor;

  const LeaveQuashCaseProcessor = {
    commit,
    save
  }
  const comment = _this.processor.getComment()
  let param = props.param;
  param = {
    ...param,
    comment,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    common: _this.processor,
    callBack: () => {
      _this.$flexTabs.close(props.param.__id)
      param.preId && _this.$refresh(props.param.preId);
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}
const render = () => {
  return <WorkflowTaskProcessor showSignComment={false}  buttonClick={buttonClick} ready={ready} param={props.param}
                                resourceUrl={_this.resourceUrl} summaryUrl={_this.summaryUrl}
                                feedbackStatusUrl={_this.feedbackStatusUrl} showReqNo={true}/>;
}
defineExpose({
  commit
})
</script>
