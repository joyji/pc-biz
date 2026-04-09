<template>
  <component :is="render" />
</template>

<script lang="jsx" setup>

import CommonDocListItemList from '../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue';
import { onMounted, reactive } from 'vue';

const _this  = getCurrentInstance().proxy;

const props = defineProps(["param"])

const record = props.param.record;

const lawsuitFeeDoctListRef = ref(null);

const state = reactive({
  objectType: 'LawsuitFeeProcess',
  objectId: props.param.feeApplyId,
  flag: false
})

onMounted(() => {
  state.flag = true;
})

record.taskDefKey = props.param.workflowTask.taskDefKey;
record.taskName = props.param.workflowTask.taskName;

const render = () => {
  return (
    <div>
      {state.flag &&
        <CommonDocListItemList
          objectId={state.objectId}// 附件一览objectId
          objectType={state.objectType}// 附件一览objectType
          record={record}
          readOnly={props.param.readOnly}
          hideHistory={true}
          ref={lawsuitFeeDoctListRef}
        />
      }
    </div>
  )
}

const refreshDoc = ()=>{
  lawsuitFeeDoctListRef.value&&lawsuitFeeDoctListRef.value.refresh&&lawsuitFeeDoctListRef.value.refresh()
}

defineExpose({
  refreshDoc
})
</script>
<style lang="less"></style>