<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import WorkflowTaskProcessor from '../../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';


const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
_this.resourceUrl = `/workflow/resource/taskResource/${props.param.record.taskId}`;
_this.summaryUrl = `/workflow/query/workflowTask/${props.param.record.taskId}`;
_this.feedbackStatusUrl = `/workflow/process/feedbackStatus/?taskId=${props.param.record.taskId}`;

const state = reactive({});
onMounted(() => {})

// 暂存方法
const tmpStorage = (processor,param) => {
  _this.processor.getSubRegionComponent("BrandDealerDetail").save().then(() => {
    _this.$Message.success(langData.base.appframe.common.saveSuccess);
   });
}

const ready = (processor) => {
  _this.processor = processor;
}
const submit = (processor, param) => {
  const brandDealerInfo = _this.processor.getSubRegionComponent("BrandDealerDetail");
  if(param.workflowTask.taskDefKey==='BrandDealerFlow_001'){
    brandDealerInfo.save().then(res=>{
      _this.$rest.post('/brandDealer/checkDataIsNull',{
        recordId:brandDealerInfo.recordId
      }).then((res)=>{
        TaskResolve.commit(param)
      }).catch((e)=>{
        _this.$Message.warn(e.message)
      })
    });
  }else{
    TaskResolve.commit(param)
  }
  
}
const buttonClick = (btn, jsonData, e) => {
  const processor = _this.processor;
  const BrandDealerApplyProcessor = {
    tmpStorage,
    submit,
  }
  let comment = _this.processor.getComment()
  let param = props.param;
  param = {
    ...param,
    comment,
    ...jsonData,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    common: _this.processor,
    callBack: () => {
      _this.$flexTabs.close(props.param.__id)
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
  submit,
  tmpStorage
})
</script>
<style lang='less'>

</style>
