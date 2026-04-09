<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>

import WorkflowTaskProcessor from '../../../../../appframe/Common/Workflow/WorkflowTaskProcessor'
import * as TaskResolve from '../../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';

const props = defineProps(["param", "params"])
const _this = getCurrentInstance().proxy;


const state = reactive({});
onMounted(() => {
})


const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const ShareCustomerPermitProcessor = {
    commit_855_1: (processor, param) => {
      TaskResolve.commit(param);
    }
  }
  let comment = _this.processor.getComment()
  let param = props.param;
  param = {
    ...param,
    ...jsonData,
    comment,
    common: _this.processor,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    callBack: () => {
      const isExists = _this.$flexTabs.getTabs().filter(item => item.__id === param.preId).length;
      props.params.preId !== 'Home' ? isExists > 0 ? _this.$refresh(param.preId) : _this.$flexTabs.goToTab() : _this.$flexTabs.goToTab();
      _this.$flexTabs.close(param.__id);
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}
const ready = (processor) => {
  _this.processor = processor;
}
const linkClick = (link, pageParam) => {
  return {
    ...link,
    name: `${pageParam.planName}-${link.name}`
  };
}

const render = () => {
  return <WorkflowTaskProcessor

      ready={ready}
      buttonClick={buttonClick}
      linkClick={linkClick}
      param={props.param}
  />;
}

</script>
<style lang='less'>

</style>

