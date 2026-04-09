<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";

const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;

const state = reactive({});

const ready = (processor) => {
  _this.processor = processor;
}

// 首岗提交
const firstCommit = (processor, param) => {
  const applyInfo = processor.getSubRegionComponent('SRRedRushApplyInfo');

  const isChooseData = applyInfo.isChooseData();
  if (isChooseData) {
    TaskResolve.commit(param);
  }
}

const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const LawsuitFeeRedRushApplyProcessor = { firstCommit };
  const { refresh } = props;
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
