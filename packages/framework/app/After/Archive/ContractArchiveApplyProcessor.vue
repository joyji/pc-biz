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
const save = (processor, param) => {
  let contractArchiveInfo = _this.processor.getSubRegionComponent("ContractArchiveInfo");
  contractArchiveInfo.saveAll();
}

const submit = async (processor, param) => {
  
  try {
    let contractArchiveInfo = _this.processor.getSubRegionComponent("ContractArchiveInfo");
    await contractArchiveInfo.commitAll();
    TaskResolve.commit(param)
  } catch (e) {
    _this.$Message.error(e.message || '提交失败');
    return;
  }
}

const backFront = async (processor, param) => {
  
  try {
    let contractArchiveInfo = _this.processor.getSubRegionComponent("ContractArchiveInfo");
    await contractArchiveInfo.commitAll();
    TaskResolve.backFront(param)
  } catch (e) {
    _this.$Message.error(e.message || '退回失败');
    return;
  }
}

const buttonClick = (btn, jsonData, e) => {
  const processor = _this.processor;
  const ContractArchiveApplyProcessor = {
    save,
    submit,
    backFront
  }
  let comment = _this.processor.getComment();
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
  save,
  submit,
  backFront
})
</script>
<style lang='less'>

</style>
