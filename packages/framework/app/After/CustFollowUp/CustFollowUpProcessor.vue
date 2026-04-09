<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../appframe/Common/Workflow/TaskProcess/TaskResolve';
import { Detector } from "@amix/components"

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;

_this.resourceUrl = `/workflow/resource/taskResource/${props.param.record.taskId}`;
_this.summaryUrl = `/workflow/query/workflowTask/${props.param.record.taskId}`;
_this.feedbackStatusUrl = `/workflow/process/feedbackStatus/?taskId=${props.param.record.taskId}`;

onMounted(() => {
});

const ready = (processor) => {
  _this.processor = processor;
}

const handleSave = (param) => {
  const basicInfo = _this.processor.getSubRegionComponent('BasicInfo');
  if (basicInfo) {
    basicInfo.handleSaveAll(null, true);
  }
};

const saveAndCommit = (processor, param) => {
  const pageParam = param.workflowTask.workflowProc.pageParam
  if (param.workflowTask.taskDefKey === 'Project_Manager') {
    const basicInfo = _this.processor.getSubRegionComponent('BasicInfo');
    if (basicInfo) {
      basicInfo.handleCheckAllData().then((res) => {
        basicInfo.handleSaveAll(() => {
          const paramsObj = {
            params: {
              id: pageParam?.id
            },
            code: 'CustFollowUpApply',
          };
          const modal = processor.openDetector(paramsObj, () => {
            TaskResolve.commit(param);
            modal.close()
          });
        }, false);
      }).catch((e) => {
        console.log(e)
        _this.$Message.error("请完善信息后提交！");
      })
    }
  } else {
    TaskResolve.commit(param);
  }
};

const viewRelatedProcess = (param) => {
  _this.$flexTabs.open(`${param.custName}`, 'After/CustFollowUp/RelatedProcessList', {
    param,
  });
};


const buttonClick = (btn, params) => {
  const CustFollowUpProcessor = {
    handleSave,
    saveAndCommit,
    viewRelatedProcess
  }
  const comment = _this.processor.getComment();
  const processor = _this.processor;
  let param = props.param;
  param = {
    ...param,
    ...params,
    comment,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    common: processor,
    callBack: () => {
      _this.$flexTabs.close(param.__id);
      param.preId && _this.$refresh(props.param.preId);
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}
const render = () => {
  return <WorkflowTaskProcessor buttonClick={buttonClick} ready={ready} param={props.param} resourceUrl={_this.resourceUrl} summaryUrl={_this.summaryUrl}
    feedbackStatusUrl={_this.feedbackStatusUrl} />;
}
defineExpose({
  handleSave,
  saveAndCommit,
  viewRelatedProcess
})
</script>
