<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

import CommonDocListItemList from '@/../appframe/Common/DocList/Operate/CommonDocListItemList.vue';
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  header: String,
  processor: String,
  param: Object,
  readOnly: Boolean,
});
const state = reactive({});

onMounted(() => { });
const render = () => {
  const record = {
    taskId: props.param.record.taskId,
    taskName: props.param.workflowTask.taskName,
    taskDefKey: props.param.workflowTask.taskDefKey,
    procDefKey: props.param.workflowTask.workflowProc.procDefKey,
    procId: props.param.workflowTask.procId
  };
  return <div>
    <CommonDocListItemList
        objectId={props.param.applyId}
        objectType={"BlackList"}
        readOnly={props.readOnly}
        record={record}
        hideHistory={true}
    />
  </div>;
};
</script>
<style lang="less"></style>