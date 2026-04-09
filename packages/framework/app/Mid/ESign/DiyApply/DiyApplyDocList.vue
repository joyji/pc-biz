<template>
    <component :is='render'></component>
</template>

<script setup lang='jsx'>
import CommonDocListItemList from "../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

const props = defineProps(['param', "readOnly"])
//const record = props.param.record;
const _this = getCurrentInstance().proxy;

const record = {
  taskId: props.param.record.taskId,
  taskName: props.param.workflowTask.taskName,
  taskDefKey: props.param.workflowTask.taskDefKey,
  procDefKey: props.param.workflowTask.workflowProc.procDefKey,
  procId: props.param.workflowTask.procId
};

const state = reactive({
    objectGroup: [],
    flag: false
});

onMounted(() => {
  state.flag = true;
})

const render = () => {
    return (
        <div>
            {
                state.flag &&
                <CommonDocListItemList
                    objectId={props.param.diyApplyId}
                    objectType={"SignDiyDocList"}
                    readOnly={props.readOnly}
                    record={record}
                    hideHistory={false}
                />
            }
        </div>
    );
}

</script>
<style lang='less'></style>