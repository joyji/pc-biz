<template>
    <component :is='render'></component>
</template>

<script setup lang='jsx'>
import CommonDocListItemList from "../../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

const props = defineProps(['param', "readOnly"])
const record = props.param.record;
const _this = getCurrentInstance().proxy;


const state = reactive({
    objectGroup: [],
    flag: false,
    fileName:null
});

onMounted(() => {
    state.flag = true;
    _this.$rest.post(`/wkflCommon/getFileName/${props.param.ObjectId}/${'MajorEventApproveFlow'}`, {}, {}, 'after').then((value) => {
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
record.taskName =  props.param.workflowTask.taskName;


const render = () => {
    return (
        <div>
            {
                state.flag &&
                <CommonDocListItemList
                    objectId={props.param.ObjectId}
                    objectType={"MajorEventApproveFlow"}
                    readOnly={props.readOnly}
                    record={record}
                    hideHistory={true}
                    downloadName={state.fileName}
                />
            }
        </div>
    );
}

</script>