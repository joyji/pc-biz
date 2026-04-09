<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import CommonDocListItemList from "../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

const attrs = useAttrs();

const props = defineProps(["param", "readOnly"]);

const _this = getCurrentInstance().proxy;

const state = reactive({ fileName: '设备款投放申请流程附件' });
const payApplyDocListRef = ref(null);

const record = {
  taskId: props.param.record.taskId,
  taskName: props.param.workflowTask.taskName,
  taskDefKey: props.param.workflowTask.taskDefKey,
  procDefKey: props.param.workflowTask.workflowProc.procDefKey,
  procId: props.param.workflowTask.procId
};

const itemCodePermission = ()=>{
  let leaseElementsFlag = false;
  const roles = _this.$cache.getUser().roles;
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0512' || item.code === 'R0511' || item.code === 'R0510') leaseElementsFlag = true
    })
  }
  return [{
    itemCode:'LeaseElements',
    allowUpload:leaseElementsFlag,
    allowDelete:leaseElementsFlag
  }]
}

const render = () => {
  return (
    <div>
      <CommonDocListItemList
        objectId={props.param?.payId}
        objectType={"PAY_APPLY_FLOW"}
        record={record}
        readOnly={props.readOnly}
        downloadName={state.fileName}
        itemCodePermission={itemCodePermission}
        ref={payApplyDocListRef}
      />
    </div>
  );
};
const refreshDoc = ()=>{
  payApplyDocListRef.value&&payApplyDocListRef.value.refresh&&payApplyDocListRef.value.refresh()
}
defineExpose({
  refreshDoc 
  })
</script>
