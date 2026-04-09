<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";

const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;

onMounted(() => {
  console.log("诉讼申请Processor·······")
  console.log(props.param)
})
const ready = (processor) => {
  _this.processor = processor;
}
const handleSave = (processor, param) => {

  console.log("保存")
  const Detail = _this.processor.getSubRegionComponent("Detail");
  const basicInfo = Detail.getBasicInfo();
  const lawsuitContracts = Detail.getContractList();
  const lawsuitApplyId = Detail.getLawsuitApplyId()
  const op = Detail.getOp();
  console.log(basicInfo)
  console.log(lawsuitContracts)
  _this.$rest.post('/lawsuitapply/save', {
    "data": {
      lawsuitApplyId,
      basicInfo,
      lawsuitContracts,
      procId:props.param.record.procId,
      op
    }
  }, null, 'after').then(() => {
    _this.$Message.success("操作成功");
    _this.$flexTabs.refresh();
  }).catch(e => {
    _this.$Notify.error(e.message);
  });

}
const handleCancel = (processor, param) => {
  _this.$flexTabs.close(props.param.__id)
}
const detcFilter = (detcList, taskDefKey) => {

  return detcList;
}
const handleSubmit = (processor, param) => {
  const Detail = _this.processor.getSubRegionComponent("Detail");
  const basicInfo = Detail.getBasicInfo();
  const contractList = Detail.getContractList();
  const lawsuitApplyId = Detail.getLawsuitApplyId()
  _this.$rest.post('/lawsuitapply/save', {
    "data": {
      lawsuitApplyId,
      basicInfo,
      procId:props.param.record.procId,
      "lawsuitContracts": contractList
    }
  }, null, 'after').then(() => {
    const paramsObj = {
      params: {
        lawsuitApplyId
      },
      code: 'LawsuitApply',
      detcFilter: (detcList) => detcFilter(detcList, param.record.taskDefKey),
      customEvent: [

      ]
    };
    const detectorModal = processor.openDetector(paramsObj, () => {
      TaskResolve.commit(param)
      detectorModal.close()
    });
  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}
const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const LawsuitApplyProcessor = {
    handleSave,
    handleSubmit,
    handleCancel
  }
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
      _this.$flexTabs.close(props.param.__id)
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}
const render = () => {
  return <WorkflowTaskProcessor buttonClick={buttonClick} ready={ready} param={props.param} />;
}
defineExpose({
  handleSave,
  handleSubmit
})
</script>
