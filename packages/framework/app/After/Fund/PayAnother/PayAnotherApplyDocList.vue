<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import CommonDocListItemList from "../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

import { reactive } from "vue";

const attrs = useAttrs();

const props = defineProps(["param", "readOnly"]);
const _this = getCurrentInstance().proxy;

const state = reactive({ fileName: '代付申请流程附件' });

const record = {
  taskId: props.param.record.taskId,
  taskName: props.param.workflowTask.taskName,
  taskDefKey: props.param.workflowTask.taskDefKey,
};

onMounted(() => {
  // const actionId = props.param?.actionId;

  // _this.$rest.post(`/fund/payAnother/getBatchDocFileName/${props.param.payId}`, {}, {}, 'after').then((value) => {
  //   if (value && value.code === '00000000') {
  //     state.fileName = value.data;
  //   } else {
  //     _this.$Message.error(value.msg);
  //   }
  // }).catch((error) => {
  //   _this.$Message.error(error.message);
  // });
})

const render = () => {
  return (
    <div>
      {state.fileName ?
        <CommonDocListItemList
          objectId={props.param.payId}
          objectType={"PAY_ANOTHER_APPLY_FLOW"}
          readOnly={props.readOnly}
          record={record}
          hideHistory={true}
          downloadName={state.fileName}
        />
        : <div />
      }
    </div>
  );
};
defineExpose({});
</script>
