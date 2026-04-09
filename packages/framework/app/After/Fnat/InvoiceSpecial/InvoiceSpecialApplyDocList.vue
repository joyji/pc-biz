<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import CommonDocListItemList from "../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

import { reactive } from "vue";

const attrs = useAttrs();

const props = defineProps(["param", "readOnly"]);
const _this = getCurrentInstance().proxy;

const state = reactive({ fileName: '销项票特殊开票申请流程附件' });

const record = {
  taskId: props.param.record.taskId,
  taskName: props.param.workflowTask.taskName,
  taskDefKey: props.param.workflowTask.taskDefKey,
};


const render = () => {
  return (
    <div>
      <CommonDocListItemList
        objectId={props.param.applyId}
        objectType={"INVOICE_SPECIAL_APPLY_FLOW"}
        readOnly={props.readOnly}
        record={record}
        hideHistory={true}
        downloadName={state.fileName}
      />
    </div>
  );
};
defineExpose({});
</script>
