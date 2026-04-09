<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import CommonDocListItemList from "../../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

const props = defineProps(['param', "readOnly"])
const record = {
  taskId: props.param.record.taskId,
  taskName: props.param.workflowTask.taskName,
  taskDefKey: props.param.workflowTask.taskDefKey,
  procDefKey: props.param.workflowTask.workflowProc.procDefKey,
  procId: props.param.workflowTask.procId
}
const _this = getCurrentInstance().proxy;

const state = reactive({
  flag:false
});

onMounted(() => {
  state.flag = true;
})

const render = () => {
  return (
      <div>
        {state.flag &&
          <CommonDocListItemList
              objectId={props.param.storageRecordId}
              objectType={"EquipStorage"}
              record={record}
              hideHistory={true}
              readOnly={props.readOnly}
          />
        }
      </div>
  );
}

</script>
<style lang='less'>

</style>
