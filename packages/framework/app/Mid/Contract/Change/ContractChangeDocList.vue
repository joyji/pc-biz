<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import CommonDocListItemList from "../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

const _this = getCurrentInstance().proxy;
const props = defineProps({
  header: String,
  commonvalue: String,
  processor: String,
  param: Object,
  readOnly: Boolean,
  histTaskResourceMode: Boolean,
  getSubRegionComponent: Function,
});
const state = reactive({});
const commonDocRef = ref();
onMounted(() => { });
const getName = ()=>{
  return props?.getSubRegionComponent('businessInfo')?.getLesseeName()
}
const validateRequired = () => {
  return commonDocRef.value.validateRequired()
}

const refreshDoc = () =>{
  commonDocRef.value&&commonDocRef.value.refresh&&commonDocRef.value.refresh()
}


const render = () => {
  const record = {
    taskId: props.param.record.taskId,
    taskName: props.param.workflowTask.taskName,
    taskDefKey: props.param.workflowTask.taskDefKey,
    procDefKey: props.param.workflowTask.workflowProc.procDefKey,
    procId: props.param.workflowTask.procId
  };
  return (
      <div>
        <CommonDocListItemList
            objectId={props.param.contractApplyId}
            objectType={"ContractChangeDocList"}
            record={record}
            readOnly={props.readOnly}
            downloadName={getName}
            ref={commonDocRef}
        />
      </div>
  );
}
defineExpose({
  validateRequired,
  refreshDoc
})
</script>
<style lang='less'>

</style>
