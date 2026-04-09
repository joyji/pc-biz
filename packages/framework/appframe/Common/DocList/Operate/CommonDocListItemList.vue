<template>
  <component :is="render" />
</template>

<script lang="jsx" setup>
import SimpleDocListItemList from './SimpleDocListItemList.vue';
import HistoryDocList from './HistoryDocList.vue';

import {onUnmounted, reactive} from 'vue';

const props = defineProps(["param", "objectId", "objectType", "record", "readOnly", "hideHistory","downloadName",'hiddenSerial','itemCodePermission', 'custShowProps']);
const simpleDocListItemRef = ref();
let record = props.record;
const state = reactive({
  objectId: props.objectId,
  objectType: props.objectType,
  taskId: record?.taskId,
  taskName: record?.taskName,
  taskDefKey: record?.taskDefKey,
  procDefKey:record?.procDefKey,
  procId:record?.procId,
  readOnly: props.readOnly,
  custShowProps: props.custShowProps,
  flag: false
})

onUnmounted(()=> {
  Object.keys(state).map(key => {
    state[key] = null
  })
  simpleDocListItemRef.value = null
  record = null
})

const refresh = () =>{
  simpleDocListItemRef.value.refresh();
}
const setRowVisible = (rows,flag) =>{
  simpleDocListItemRef.value.setRowVisible(rows,flag)
}
const getData = () =>{
  return simpleDocListItemRef.value.getData()
}
const validateRequired = () =>{
  return simpleDocListItemRef.value.validateRequired()
}


//TODO: groupIdField={"objectId"}后续待优化
const render = () => {
  return (
    <div><div>
      <SimpleDocListItemList
        legend={'附件一览'}
        objectId={state.objectId}
        objectType={state.objectType}
        extendsParams={state}
        readOnly={state.readOnly}
        groupIdField={"groupId"}
        ref={simpleDocListItemRef}
        groupNameField={'groupName'}
        contextPath={'config'}
        downloadName={props.downloadName}
        taskDefKey={state.taskDefKey}
        procDefKey={state.procDefKey}
        hiddenSerial={props.hiddenSerial}
        itemCodePermission={props.itemCodePermission}
        custShowProps={props.custShowProps}
      />
     {!props.hideHistory&&<HistoryDocList
        legend={'历史附件'}
        objectId={state.objectId}
        objectType={state.objectType}
        procId={state.procId}
        extendsParams={state}
        dataFormId={'common-CmonSimpleDocListItemHistList'}
        readOnly={true}
        groupIdField={"objectId"}
        groupNameField={'objectIntro'}
        contextPath={'config'}
      />}
    </div></div>
  )
}

defineExpose({
  refresh,
  setRowVisible,
  getData,
  validateRequired
})
</script>
<style lang="less"></style>