<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {DataTable, DetailInfo,Upload} from "@amix/components";

import CommonDocListItemList from "../../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

let _this  = getCurrentInstance().proxy;
const props = defineProps(["params","param","readOnly"]);
const record = {
  taskId: props.param.record.taskId,
  taskName: props.param.workflowTask.taskName,
  taskDefKey: props.param.workflowTask.taskDefKey,
  procDefKey: props.param.workflowTask.workflowProc.procDefKey,
  procId: props.param.workflowTask.procId
}
onMounted(() => {
})

const dataReady = async (voList) => {
}


const getData = (voList) => {
  return _this.voList.getData()
}
const formReady = async (voList) => {
  _this.voList = voList;
}



const render = () => {
  return (
      <CommonDocListItemList
          objectId={props.params.equipId}
          objectType={"Equip"}
          record={record}
          hideHistory={true}
          readOnly={props.readOnly}
      />
  )
}
defineExpose({
  getData
})


</script>