<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import CommonDocListItemList from "../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

const props = defineProps(['param', "readOnly","getSubRegionComponent"])
const _this = getCurrentInstance().proxy;

const contractSignDocList = ref(null);

const record = {
  taskId: props.param.record.taskId,
  taskName: props.param.workflowTask.taskName,
  taskDefKey: props.param.workflowTask.taskDefKey,
  procDefKey: props.param.workflowTask.workflowProc.procDefKey,
  procId: props.param.workflowTask.procId
};

const getName = ()=>{
  return props.getSubRegionComponent&&props.getSubRegionComponent('contractSignInfo').getLesseeName()
}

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
              objectId={props.param.contractApplyId}
              objectType={"ContractSignDocList"}
              record={record}
              readOnly={props.readOnly}
              itemCodePermission={itemCodePermission}
              downloadName={getName}
              ref={contractSignDocList}
        />
      </div>
  );
}

const refreshDoc = ()=>{
  contractSignDocList.value&&contractSignDocList.value.refresh&&contractSignDocList.value.refresh()
}

defineExpose({
  refreshDoc
})

</script>
<style lang='less'>

</style>
