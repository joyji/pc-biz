<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../appframe/Common/Workflow/TaskProcess/TaskResolve";
import {Detector} from "@amix/components";

const props = defineProps(['param'])
const _this = getCurrentInstance().proxy;

_this.resourceUrl = `/workflow/resource/taskResource/${props.param.record.taskId}`;
_this.summaryUrl = `/workflow/query/workflowTask/${props.param.record.taskId}`;
_this.feedbackStatusUrl = `/workflow/process/feedbackStatus/?taskId=${props.param.record.taskId}`;

const state = reactive({});

onMounted(() => {
  console.log("------>例外报送自定义processor")
  console.log(props.param)
});

const ready = (processor) => {
  _this.processor = processor;
}

const handleSave = (processor, param) => {
  const ExtraSubmissionDetail = _this.processor.getSubRegionComponent("ExtraSubmissionDetail");
  const noReportedData=ExtraSubmissionDetail.getNoReportedData()
  const reportedData=ExtraSubmissionDetail.getReportedData()
  const reason= ExtraSubmissionDetail.getReason()
  const submissionTaskId= ExtraSubmissionDetail.getSubmissionTaskId()
  console.log(noReportedData)
  console.log(reportedData)
  console.log(reason)
  _this.$rest.post('/latesubmission/extraSave', {
    "data":{
      submissionTaskId,
      noReportedData,
      reportedData,
      "reason":reason.reason,
    }

  }, null, 'after').then(() => {
    _this.$Message.success("操作成功");
    ExtraSubmissionDetail.refresh()

  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}

const detcFilter = (detcList,taskDefKey) =>{

  return detcList;
}
const handleSubmit = (processor, param) => {
  const ExtraSubmissionDetail = _this.processor.getSubRegionComponent("ExtraSubmissionDetail");
  const noReportedData=ExtraSubmissionDetail.getNoReportedData()
  const reportedData=ExtraSubmissionDetail.getReportedData()
  const reason= ExtraSubmissionDetail.getReason()
  const submissionTaskId= ExtraSubmissionDetail.getSubmissionTaskId()
  const contractIds =ExtraSubmissionDetail.getContractIds()
      _this.$rest.post('/latesubmission/extraSave', {
    "data":{
      submissionTaskId,
      noReportedData,
      reportedData,
      "reason":reason.reason,
    }

  }, null, 'after').then(() => {
        ExtraSubmissionDetail.refresh()
        const paramsObj = {
      params: {
        submissionTaskId,
        contractIds
      },
      code: 'ExtraSubApply',
      detcFilter:(detcList)=>detcFilter(detcList,param.record.taskDefKey),
      customEvent:[

      ]
    };
    const detectorModal=processor.openDetector(paramsObj,()=>{
      TaskResolve.commit(param)
      detectorModal.close()
    });



  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}


const buttonClick = (btn,params) => {
  const processor = _this.processor;
  const ExtraSubmissionProcessor = {
    handleSave,
    handleSubmit
  }
  const comment = _this.processor.getComment();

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
      _this.$flexTabs.close(props.param.__id)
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
  handleSubmit
})
</script>