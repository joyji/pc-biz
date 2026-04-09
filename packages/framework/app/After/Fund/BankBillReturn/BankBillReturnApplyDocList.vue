<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import CommonDocListItemList from "../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

import { reactive } from "vue";

const attrs = useAttrs();

const props = defineProps(["param", "readOnly"]);

const _this = getCurrentInstance().proxy;

const state = reactive({ fileName: '网银退还流程附件' })

const record = {
  taskId: props.param.record.taskId,
  taskName: props.param.workflowTask.taskName,
  taskDefKey: props.param.workflowTask.taskDefKey,
};

const render = () => {
  return (
    <div>
      <CommonDocListItemList
        objectId={props.param.payId}
        objectType={"BANK_BILL_RETURN_APPLY_FLOW"}
        record={record}
        readOnly={props.readOnly}
        hideHistory={true}
        downloadName={state.fileName}
      />
    </div>
  );
};
defineExpose({});
</script>
