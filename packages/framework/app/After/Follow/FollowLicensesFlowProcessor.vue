<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import WorkflowTaskProcessor from '../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../appframe/Common/Workflow/TaskProcess/TaskResolve';


const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;


const state = reactive({});
onMounted(() => {
})

const ready = (processor) => {
  _this.processor = processor;
}

const submit =  (processor, param) => {
  const paramsObj = {
    params: {
      batchNo: param.batchNo,
      taskDefKey:param.workflowTask.taskDefKey,
    },
    code: 'FollowLicensesDetector'
  };
  let detectorModal = processor.openDetector(paramsObj,()=>{
    detectorModal.close()
    TaskResolve.commit(param)
  });
}
const buttonClick = (btn, jsonData, e) => {
  const processor = _this.processor;
  const FollowLicensesFlowProcessor = {
    submit,
  }
  let comment = _this.processor.getComment()
  let param = props.param;
  param = {
    ...param,
    ...jsonData,
    comment: comment,
    common: _this.processor,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    callBack: () => {
      _this.$flexTabs.close(param.__id);
      param.preId && _this.$refresh(props.param.preId);
    }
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
  submit
})
</script>
<style lang='less'>

</style>
