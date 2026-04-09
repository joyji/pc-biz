<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';

import { Message } from '@amix/components';


const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;

const state = reactive({});
onMounted(() => {
})
 
const infoSave = (processor, param) => {
  // 保存
  processor.getSubRegionComponent("InsurancePaymentInfo").saveWithoutValidate().then(() => {
    _this.$Message.success(langData.base.appframe.common.saveSuccess);
   });
 
}

const submitAll = (processor, param) => {
  // 保存
  processor.getSubRegionComponent("InsurancePaymentInfo").saveAll().then(() => {
    _this.$Message.success(langData.base.appframe.common.saveSuccess);
    invokeDetector(processor, param)
  }).catch(e=>{
    _this.$Message.error(e.message)
   });
 
}
 
const invokeDetector=(processor,param)=>{
  const pageParam = JSON.parse(props.param.record.pageParam)

  let detectorCode = 'InsurancePaymentDetector';
  const paramsObj= {
    params: {
      payDetailId: pageParam.payDetailId,
      flag: pageParam.flag
    },
    code: detectorCode,
  };
  let modal = processor.openDetector(paramsObj,()=>{
    TaskResolve.commit(param);
    modal.close()
  });
}
 
const buttonClick = (btn,params) => {
  const processor = _this.processor;
  const InsurancePaymentProcessor = {
    infoSave,
    submitAll
  }
  let comment = _this.processor.getComment()
  let param = props.param;
  param = {
    ...param,
    ...params,
    comment,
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
  return <WorkflowTaskProcessor ready={ready} buttonClick={buttonClick}
                                linkClick={linkClick} param={props.param} />;
}
defineExpose({
  infoSave,
  submitAll
})
</script>
<style lang='less'>

</style>
