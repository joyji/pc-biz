<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../appframe/Common/Workflow/TaskProcess/TaskResolve';


const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
//const pageParam = JSON.parse(props.param.record.pageParam)

const ready = (processor) => {
  _this.processor = processor;
}

// 金融产品变更申请-暂存
const applyTemporarilySave = (processor,param) =>{
  const ProdAddOnlineApply = processor.getSubRegionComponent('ProdAddOnlineApply');
  ProdAddOnlineApply.tempSaveInfo();
}

// 金融产品变更申请-保存
const applySave = (processor,param) =>{
  const ProdAddOnlineApply = processor.getSubRegionComponent('ProdAddOnlineApply');
  ProdAddOnlineApply.saveInfo();
}

// 金融产品变更申请-提交
const submit = (processor,param) =>{
  const ProdAddOnlineApply = processor.getSubRegionComponent('ProdAddOnlineApply');   
  ProdAddOnlineApply.saveInfo(()=>{
    TaskResolve.commit(param)
    // 风险探测
    // invokeDetector(processor,param);
  })
}

const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const ProdAddOnlineProcessor = {
    applyTemporarilySave,
    applySave,
    submit
  }
  let comment = _this.processor.getComment()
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
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}

const render = () => {
  return <WorkflowTaskProcessor
      buttonClick={buttonClick}
      ready={ready}
      param={props.param}
  />;
}
defineExpose({
})
</script>
<style lang='less'>

</style>
