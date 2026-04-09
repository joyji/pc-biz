<template>
  <component :is="render" />
</template>

<script lang="jsx" setup>
import CommonDocListItemList from '../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue';
import { onMounted, reactive } from 'vue';

const _this = getCurrentInstance().proxy;

const props = defineProps(["param"])

const record = props.param.record;

const attrs = useAttrs()

const state = reactive({
  objectType: 'LawsuitApplyProcess',
  objectId: props.param.lawsuitApplyId,
  flag: false,
  fileName: null
})

onMounted(() => {
  state.flag = true;
  _this.$rest.post(`/wkflCommon/getFileName/${state.objectId}/${state.objectType}`, {}, {}, 'after').then((value) => {
    if (value && value.code === '00000000') {
      state.fileName = value.data;
    } else {
      _this.$Message.error(value.msg);
    }
  }).catch((error) => {
    _this.$Message.error(error.message);
  });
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
          downloadName={state.fileName}
        />
      }
    </div>
  )
}
</script>