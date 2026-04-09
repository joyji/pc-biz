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
  let followMattersInfo = _this.processor.getSubRegionComponent("followMattersChangeApplyInfo");
  return followMattersInfo.saveWithoutValidate()
}
const saveData = (processor,param) => {
  let followMattersInfo = _this.processor.getSubRegionComponent("followMattersChangeApplyInfo");
  return followMattersInfo.saveData()
}
const detcFilter = (detcList,taskDefKey) =>{
  if(taskDefKey != 'FollowMattersChangeFlow_01'){
    detcList = detcList.filter(item => item.itemCode !== 'NoModifyDetector');
  }
  return detcList;
}
const submit = async (processor, param) => {
  let followMattersInfo = _this.processor.getSubRegionComponent("followMattersChangeApplyInfo");
  try {
    let isChange = followMattersInfo.isChange()
    if(isChange == true){
      await saveData();
    } else if(isChange == false){
      _this.$Message.error('未修改任何内容，请确认！');
      return;
    } else {
      return;
    }
  }catch (e){
    _this.$Message.error(e.message||'保存失败');
    return;
  }

  let isChangeHandoverStatus= await followMattersInfo.isChangeHandoverStatus();
  if (!isChangeHandoverStatus){
    return Promise.reject();
  } else {
    const paramsObj = {
      params: {
        followId: param.followId,
        taskDefKey:param.workflowTask.taskDefKey,
      },
      code: 'SubmitFollowMattersChangeApply',
      detcFilter:(detcList)=>detcFilter(detcList,param.workflowTask.taskDefKey)
    };
    let detectorModal = processor.openDetector(paramsObj,()=>{
      detectorModal.close()
      TaskResolve.commit(param)
    });
  }
}
const buttonClick = (btn, jsonData, e) => {
  const processor = _this.processor;
  const FollowMattersChangeApplyProcessor = {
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
