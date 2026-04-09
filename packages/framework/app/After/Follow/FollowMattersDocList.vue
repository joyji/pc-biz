<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import CommonDocListItemList from "../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

const props = defineProps(['param', "readOnly"])
const _this = getCurrentInstance().proxy;
const fileRef = ref();

const record = {
  taskId: props.param.record.taskId,
  taskName: props.param.workflowTask.taskName,
  taskDefKey: props.param.workflowTask.taskDefKey,
  procDefKey: props.param.workflowTask.workflowProc.procDefKey,
  procId: props.param.workflowTask.procId
};

const refresh = () =>{
  fileRef.value.refresh()
}
const setRowVisible = (rows,flag) =>{
  return fileRef.value.setRowVisible(rows,flag)
}
const getData= () =>{
  return fileRef.value&&fileRef.value.getData()
}
const itemCodePermission = ()=>{
  let flag = false
  const roles = _this.$cache.getUser().roles;
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0512' || item.code === 'R0511' || item.code === 'R0510') flag = true
    })
  }
  return [{
    itemCode:'RegisterNumber',
    allowUpload:flag,
    allowDelete:flag
  },{
    itemCode:'LeaseElements',
    allowUpload:flag,
    allowDelete:flag
  }]
}
const render = () => {
  return (
      <div>
          <CommonDocListItemList
              ref={fileRef}
              objectId={props.param.followId}
              itemCodePermission={itemCodePermission}
              objectType={"FollowMattersDocList"}
              record={record}
              readOnly={props.readOnly}
              hiddenSerial={true}
          />
      </div>
  );
}
defineExpose({
  refresh,
  setRowVisible:setRowVisible,
  getData
})
</script>
<style lang='less'>

</style>
