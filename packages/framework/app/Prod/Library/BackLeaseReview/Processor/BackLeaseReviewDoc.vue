<template>
  <component :is="render" />
</template>

<script lang="jsx" setup>

import CommonDocListItemList from '../../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue';
import { onMounted, reactive } from 'vue';

let _this  = getCurrentInstance().proxy;
const props = defineProps(["param","readOnly"])
const record = props.param.workflowTask;
record.procDefKey = props.param.workflowTask.workflowProc.procDefKey;
const objectType = props.param.workflowTask.workflowProc.objectType;
const attrs = useAttrs()
const backLeaseDoctListRef = ref(null);

const state = reactive({
  objectType: objectType,
  objectId: props.param.applyId ,
  flag: false
})

onMounted(() => {
  // _this.$rest.get()
  //   .then(data=>{
  //     取值逻辑
  state.flag = true;
  //   })
  //   .catch(err=>{
  //     console.log(err);
  //   })

})

const render = () => {
  return (
      <div>
        {state.flag &&
            <CommonDocListItemList
                ref={backLeaseDoctListRef}
                objectId={state.objectId}//附件一览objectId
                objectType={state.objectType}//附件一览objectType
                readOnly={props.readOnly}
                record={record}
                hideHistory='1'
            />
        }
      </div>
  )
}
const refreshDoc = ()=>{
  backLeaseDoctListRef.value&&backLeaseDoctListRef.value.refresh&&backLeaseDoctListRef.value.refresh()
}
defineExpose({
  refreshDoc
})
</script>
<style lang="less"></style>