<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

import CommonDocListItemList from '@/../appframe/Common/DocList/Operate/CommonDocListItemList.vue';
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  header: String,
  commonvalue: String,
  processor: String,
  param: Object,
  readOnly: Boolean,
  histTaskResourceMode: Boolean,
  getSubRegionComponent: Function,
  submissionTaskId: String
});
const state = reactive({});
const commonDocRef = ref();
onMounted(() => { });

const validateRequired = () => {
  return commonDocRef.value.validateRequired()
}
const render = () => {
  const record = {
    taskId: props.param.record.taskId,
    taskName: props.param.workflowTask.taskName,
    taskDefKey: props.param.workflowTask.taskDefKey,
    procDefKey: props.param.workflowTask.workflowProc.procDefKey,
    procId: props.param.workflowTask.procId
  };
  return (
    <div>
      <CommonDocListItemList
        objectId={props.param.submissionTaskId}
        objectType={"ExtraSubmissionProcess"}
        record={record}
        hideHistory='1'
        readOnly={props.readOnly || props.param.readOnly}
      />
    </div>
  );
}
defineExpose({validateRequired})
</script>
<style lang="less"></style>
