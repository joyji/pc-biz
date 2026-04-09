<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import WorkflowTaskProcessor from "../../../appframe/Common/Workflow/WorkflowTaskProcessor";
import * as TaskResolve from "../../../appframe/Common/Workflow/TaskProcess/TaskResolve";
import {Detector} from "@amix/components";

const props = defineProps(['param']);
const _this = getCurrentInstance().proxy;
_this.resourceUrl = `/workflow/resource/taskResource/${props.param.record.taskId}`;
_this.summaryUrl = `/workflow/query/workflowTask/${props.param.record.taskId}`;
_this.feedbackStatusUrl = `/workflow/process/feedbackStatus/?taskId=${props.param.record.taskId}`;

const state = reactive({
  taskDefKey:null
});
onMounted(() => {});

const ready = (processor) => {
  _this.processor = processor;
};


const saveInfo = async() => {
  const diffPricingApplyFlowInfo = _this.processor.getSubRegionComponent("DiffPricingApplyFlowInfo");
  await diffPricingApplyFlowInfo.saveOnlyValidateBaseInfo();
  const diffPricingApplyFlowChangeInfo=  _this.processor.getSubRegionComponent("DiffPricingApplyFlowChangeInfo");
  diffPricingApplyFlowChangeInfo&&diffPricingApplyFlowChangeInfo.refresh()
}


const saveAllInfo = async() => {
  const diffPricingApplyFlowInfo = _this.processor.getSubRegionComponent("DiffPricingApplyFlowInfo");
  await diffPricingApplyFlowInfo.saveAll();
  const diffPricingApplyFlowChangeInfo=  _this.processor.getSubRegionComponent("DiffPricingApplyFlowChangeInfo");
  diffPricingApplyFlowChangeInfo&&diffPricingApplyFlowChangeInfo.refresh()
}

const saveAndcommit = (processor, param) => {
  saveAllInfo().then(data => {
          TaskResolve.commit(param);
  }).catch(err => {
    _this.$Message.error('提交失败,请联系管理员');
  })

};


const buttonClick = (btn,params) => {
  console.log(params)
  const DiffPricingApplyProcessor = {
    saveInfo,
    saveAndcommit
  }
  const processor = _this.processor;
  const { refresh } = props;
  let comment = _this.processor.getComment()
  const param = {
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
  btn.action.includes("=>") ? eval(btn.action)() : eval(btn.action);
};

const render = () => {
  return (
    <WorkflowTaskProcessor
      buttonClick={buttonClick}
      resourceUrl={_this.resourceUrl}
      summaryUrl={_this.summaryUrl}
      feedbackStatusUrl={_this.feedbackStatusUrl}
      ready={ready}
      param={props.param}
    />
  );
};
defineExpose({
})
</script>
<style lang="less"></style>
