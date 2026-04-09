<template>
    <component :is='render'></component>
</template>

<script setup lang='jsx'>
import CommonDocListItemList from "../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

const props = defineProps(['param', "readOnly"])
const record = props.param.record;
const _this = getCurrentInstance().proxy;


const state = reactive({
    objectGroup: [],
    flag: false
});

onMounted(() => {
    state.flag = true;
  console.log(props)
  debugger
})

record.taskDefKey = props.param.workflowTask.taskDefKey;
record.taskName = props.param.workflowTask.taskName;


const render = () => {
    console.log(props)
    return (
        <div>
            {
                state.flag &&
                <CommonDocListItemList
                    objectId={props.param.recordId}
                    objectType={"InvoiceChangeBatchProcess"}
                    readOnly={props.readOnly}
                    record={record}
                    hideHistory={true}
                />
            }
        </div>
    );
}

</script>