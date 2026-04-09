<template>
  <component :is="render" />
</template>

<script lang="jsx" setup>

import CommonDocListItemList from '../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue';
import { onMounted, reactive } from 'vue';

const props = defineProps(["param","readOnly"])
const record = props.param.workflowTask;
record.procDefKey = props.param.workflowTask.workflowProc.procDefKey


const state = reactive({
  objectType: 'AfterCreditInquire',
  objectId: props.param.creditInquirerApplyId ,
  flag: false
})

onMounted(() => {
  state.flag = true;
})

const render = () => {
  return (
    <div>
      {state.flag &&
        <CommonDocListItemList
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

</script>
<style lang="less"></style>