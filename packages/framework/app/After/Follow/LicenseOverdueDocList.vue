<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import CommonDocListItemList from "../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

const props = defineProps(['param', "readOnly"])
const _this = getCurrentInstance().proxy;

const record = {
  taskId: props.param.record.taskId,
  taskName: props.param.workflowTask.taskName,
  taskDefKey: props.param.workflowTask.taskDefKey,
  procDefKey: props.param.workflowTask.workflowProc.procDefKey,
  procId: props.param.workflowTask.procId
};

const render = () => {
  return (
      <div>
        <CommonDocListItemList
              objectId={props.param.followId}
              objectType={"LicenseOverdueDocList"}
              record={record}
              record={record}
              readOnly={props.readOnly}
        />
      </div>
  );
}

</script>
<style lang='less'>

</style>
