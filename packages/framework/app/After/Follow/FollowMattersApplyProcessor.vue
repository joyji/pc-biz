<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import WorkflowTaskProcessor from '../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../appframe/Common/Workflow/TaskProcess/TaskResolve';
import {Button} from '@amix/components'

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;


const state = reactive({});
onMounted(() => {
})

const ready = (processor) => {
  _this.processor = processor;
}
const save = (processor,param) => {
  let followMattersInfo = _this.processor.getSubRegionComponent("followMattersInfo");
  return followMattersInfo.saveWithoutValidate()
}
const saveData = (processor,param) => {
  let followMattersInfo = _this.processor.getSubRegionComponent("followMattersInfo");
  return followMattersInfo.saveData()
}
const detcFilter = (detcList,taskDefKey,followType,bizType) =>{
  if(taskDefKey !== 'FollowMattersFlow_01'){
    detcList = detcList.filter(item => item.itemCode !== 'InvoiceSelectDetector' && item.itemCode !== 'ContractSignDetector');
  }
  if(followType !== undefined && followType !== null){
    if(!followType.includes("Acceptance") ){
      detcList = detcList.filter(item => item.itemCode !== 'AcceptanceResultDetector');
    }
    if(!followType.includes("Invoice") ){
      detcList = detcList.filter(item => item.itemCode !== 'InvoiceSelectDetector' && item.itemCode !== 'InvoiceSelectListDetector' && item.itemCode !== 'SubmitFollowMattersApply');
    }
    if(!followType.includes("Acceptance") && !followType.includes("Invoice") ){
      detcList = detcList.filter(item => item.itemCode !== 'ContractSignDetector');
    }
    if(!followType.includes("Acceptance") && !(followType.includes("Invoice") && 'FORMAL_BACK_LEASE_INVOICE' === bizType)){
      detcList = detcList.filter(item => item.itemCode !== 'ZdFileCheck');
    }
  }
  return detcList;
}
const submit = async (processor, param) => {
  try {
    await saveData();
  }catch (e){
    _this.$Message.error(e.message||'保存失败');
    return;
  }
  const paramsObj = {
    params: {
      followId: param.followId,
      taskDefKey:param.workflowTask.taskDefKey,
    },
    code: 'SubmitFollowMattersApply',
    detcFilter:(detcList)=>detcFilter(detcList,param.workflowTask.taskDefKey,param.followType,param.bizType)
  };
  let detectorModal = processor.openDetector(paramsObj,()=>{
    detectorModal.close()
    TaskResolve.commit(param)
  });
}
const buttonClick = (btn, jsonData, e) => {
  const processor = _this.processor;
  const FollowMattersApplyProcessor = {
    save,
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
  save,
  submit,
})
</script>
<style lang='less'>

</style>
