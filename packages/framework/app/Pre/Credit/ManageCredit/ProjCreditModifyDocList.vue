<template>
  <component :is="render" />
</template>

<script lang="jsx" setup>

import CommonDocListItemList from '../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue';
import { onMounted, reactive } from 'vue';
import dayjs from "dayjs";

let _this  = getCurrentInstance().proxy;
const props = defineProps(["param"])
const record = {
  taskId: props.param.record.taskId,
  taskName: props.param.workflowTask.taskName,
  taskDefKey: props.param.workflowTask.taskDefKey,
  procDefKey: props.param.workflowTask.workflowProc.procDefKey,
  procId: props.param.workflowTask.procId
}

const attrs = useAttrs()
const projCreditDoctListRef = ref(null);


const state = reactive({
  objectType: 'PROJ_CREDIT_MODIFY',
  objectId: props.param.projManageId ,
  flag: false,
})

onMounted(() => {
  state.flag = true;
})

const render = () => {
  return (
    <div>
      {state.flag &&
        <CommonDocListItemList
          ref={projCreditDoctListRef}
          objectId={state.objectId}//附件一览objectId
          objectType={state.objectType}//附件一览objectType
          record={record}
          readOnly={props.param.readOnly}
          hideHistory='1'
          downloadName={props.param.projName.replace('项目','')+'_'+dayjs(new Date()).format('YYYYMMDD')}
        />
      }
    </div>
  )
}
const refreshDoc = ()=>{
  projCreditDoctListRef.value&&projCreditDoctListRef.value.refresh&&projCreditDoctListRef.value.refresh()
}
defineExpose({
  refreshDoc 
  })
</script>
<style lang="less"></style>