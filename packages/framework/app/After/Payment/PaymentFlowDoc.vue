<template>
  <component :is='_renderdetail'></component>
</template>

<script lang="jsx" setup>

import CommonDocListItemList from "../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";
let _this = getCurrentInstance().proxy;
const props = defineProps(["param", "readOnly"]);

const state = reactive({ fileName: null })

onMounted(() => {
  const actionId = props.param?.actionId;

  _this.$rest.post(`/payment/getPaymentDocFileName/${actionId}`, {}, {}, 'after').then((value) => {
    if (value && value.code === '00000000') {
      state.fileName = value.data;
    } else {
      _this.$Message.error(value.msg);
    }
  }).catch((error) => {
    _this.$Message.error(error.message);
  });
})

const record = {
  taskId: props.param.record.taskId,
  taskName: props.param.workflowTask.taskName,
  taskDefKey: props.param.workflowTask.taskDefKey,
  procDefKey: props.param.workflowTask.workflowProc.procDefKey,
  procId: props.param.workflowTask.procId
};

const _renderdetail = () => {
  return (
    <div>
      {state.fileName ? <CommonDocListItemList
        objectId={props.param?.applyId}
        objectType={"PAYMENT_APPLY_FLOW"}
        record={record}
        readOnly={props.readOnly}
        downloadName={state.fileName}
      /> : <div />}
    </div>
  );
}
defineExpose({
  // 暴露方法供父组件调用
})
</script>
<style lang='less'></style>
