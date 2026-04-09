<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../../appframe/Common/Workflow/WorkflowTaskProcessor'
import * as TaskResolve from '../../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({});
onMounted(() => {
})



//提交
const commit = (processor,param) => {
  const permissionTransfer = processor.getSubRegionComponent('PermissionTransfer')
  permissionTransfer.save().then(res=>{
    invokeDetector(processor, param);
  }).catch(e=>{
    _this.$Message.error(e.message||'保存失败！')
  })
}


const invokeDetector = (processor, param) => {
  let detectorCode = 'ProPermissionAllocationFlow';
  const paramsObj = {
    params: {
      taskDefKey: param.workflowTask.taskDefKey,
      procId:param.procId,
      applyId:param.applyId,
      objectType:param.record.objectType
    },
    code: detectorCode,
  };
  let modal = processor.openDetector(paramsObj, () => {
    TaskResolve.commit(param);
    modal.close()
  });
}

//保存
const saveTransfer = (processor,param) => {
  const permissionTransfer = processor.getSubRegionComponent('PermissionTransfer')
  permissionTransfer.tempSave().then(res=>{
    _this.$Message.success('保存成功')
  }).catch(e=>{
    _this.$Message.error(e.message||'保存失败！')
  })
}


const ready = (processor) => {
  _this.processor = processor;
}
const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const ProPermissionAllocationProcessor = {
    commit,
    saveTransfer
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
  return <WorkflowTaskProcessor ready={ready}
                                buttonClick={buttonClick} param={props.param} />;
}
 
</script>
<style lang='less'>

</style>
