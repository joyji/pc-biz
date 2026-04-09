<script lang="jsx" setup>
    import {DataTable} from "@amix/components";
    import CommonDocListItemList from '../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue'
    

    let _this  = getCurrentInstance().proxy
    const props = defineProps({
        param: Object,
        readOnly: Boolean
    })
    const record = {
        taskId: props.param.record.taskId,
        taskName: props.param.workflowTask.taskName,
        taskDefKey: props.param.workflowTask.taskDefKey,
        procDefKey: props.param.workflowTask.workflowProc.procDefKey,
        procId: props.param.workflowTask.procId
    };

    // const record = props.param.record;

    const render = () => {
        return (
            <CommonDocListItemList
                objectId={props.param.applyId}
                objectType={"EnterpriseInfoChange"}
                // objectGroup={state.objectGroup}
                record={record}
                readOnly={props.readOnly}
                hideHistory={true}
            />
        )
    }

</script>

<template>
    <component :is='render'></component>
</template>

<style scoped lang="less">

</style>