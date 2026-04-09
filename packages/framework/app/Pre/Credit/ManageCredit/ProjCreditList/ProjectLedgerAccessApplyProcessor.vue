<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;


const state = reactive({});
onMounted(() => {
})

const ready = (processor) => {
  _this.processor = processor;
}
const tempSave = async(processor, param) => {
  const projectLedgerAccessApplyPage = _this.processor.getSubRegionComponent("ProjectLedgerAccessApplyPage");
  if (projectLedgerAccessApplyPage) {
    projectLedgerAccessApplyPage.tempSave()
  }
}

const commit = async(processor, param) => {
  const projectLedgerAccessApplyPage = _this.processor.getSubRegionComponent("ProjectLedgerAccessApplyPage");
  if (projectLedgerAccessApplyPage) {
    projectLedgerAccessApplyPage.commit().then(()=>{
      TaskResolve.commit(param);
    })
  }
}

const buttonClick = (btn,params) => {
  const processor = _this.processor;
  const ProjectLedgerAccessApplyProcessor = {
    tempSave,commit
  }
  let comment = _this.processor.getComment()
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
<style lang="less"></style>
