<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

import CommonDocListItemList from "../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";
const _this = getCurrentInstance().proxy;

const props = defineProps(['param', "readOnly"])
const state = reactive({});
const record = {
  taskId: props.param.record.taskId,
  taskName: props.param.workflowTask.taskName,
  taskDefKey: props.param.workflowTask.taskDefKey,
  procDefKey: props.param.workflowTask.workflowProc.procDefKey,
  procId: props.param.workflowTask.procId
};

onMounted(() => { });

const render = () => {
  return (
    <div>
      <CommonDocListItemList
        objectId={props.param.payId ? props.param.payId : props.param.record.payId}
        objectType={"MarginReturnDocList"}
        record={record}
        hideHistory='1'
        readOnly={props.readOnly || props.param.readOnly}
      />
    </div>
  );
};
</script>
