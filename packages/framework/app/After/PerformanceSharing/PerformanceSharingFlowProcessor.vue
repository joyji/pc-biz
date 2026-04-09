<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import WorkflowTaskProcessor from '../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../appframe/Common/Workflow/TaskProcess/TaskResolve";

const props = defineProps(["param"])
const insThis = {};
const _this = getCurrentInstance().proxy;


const state = reactive({});
onMounted(() => {
})

const ready = (processor) => {
  insThis.processor = processor;
}

const tempSave = async(processor, param) => {
  const PerformanceSharingPage = insThis.processor.getSubRegionComponent("PerformanceSharingPage");
  if (PerformanceSharingPage) {
    PerformanceSharingPage.tempSave()
  }
}

const commit = async(processor, param) => {
  const PerformanceSharingPage = insThis.processor.getSubRegionComponent("PerformanceSharingPage");
  if (PerformanceSharingPage) {
    PerformanceSharingPage.commit().then(()=>{
      TaskResolve.commit(param);
    })
  }
}

const buttonClick = (btn,params) => {
  const processor = insThis.processor;
  const PerformanceSharingFlowProcessor = {
    tempSave,commit
  }
  let comment = insThis.processor.getComment()
  let param = props.param;
  param = {
    ...param,
    comment,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    common: insThis.processor,
    callBack: () => {
      _this.$flexTabs.close(param.__id);
      param.preId && _this.$refresh(props.param.preId);
    },
    ...params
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
  );
}
defineExpose({
  tempSave,commit
})
</script>
<style lang='less'>
</style>
