<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>
import WorkflowProcessorConfig from '../../Workflow/Processor.json';
import {onMounted, reactive} from 'vue';

let _this = getCurrentInstance().proxy;
let insThis = {};

const props = defineProps({
    param: Object,
    contextPath: String,
    height: Number
})

const state = reactive({
    adSearchTerm: {},
    loading: true,
    height: props.height
})

onMounted(() => {
  state.adSearchTerm = {'status': {value: 'approving', __opt: "Equal"}}
  state.loading = false;
})

const formReady = async (voList) => {
    insThis.voList = voList;
    insThis.voList.addButton([
        {
            name: "导出",
            onClick: handleExportExcel,
        },
    ]);
};


const dataReady = (voList) => {
    insThis.voList = voList;
    insThis.voList.setColumnTemplate('summary', (text, record, i,e) => {       
        return (
            <AutoTooltip title={text}>
                <a onClick={() => {
                    let processor = WorkflowProcessorConfig.find(item => item.key === record.procDefKey)?.['processor'];
                    let contextPath = ''
                    if (processor) {
                        contextPath = processor.split('/')[0]
                    }
                    _this.$flexTabs.open(record.procName, "Common/Workflow/TaskProcess/HistTaskPage", {
                        record: {
                            taskId: record.lastTaskId,
                            objectKey: record.objectType,
                            objectNo: record.objectId,
                        },
                        preId: _this.$param().__id,
                        contextPath: contextPath
                    })
                }}>{text}</a>
            </AutoTooltip>
        );
    });
};


// 导出excel
const handleExportExcel = () => {
    insThis.voList.exportExcel(true, "流程跟踪_" + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx', undefined, 'ASYNC', undefined, undefined, 50000);
};

//签署方视角列表
const render = () => {
    if (state.loading) {
        return null;
    }
    return (
      <div style={{ height: `${state.height}px`, backgroundColor: '#fff', boxShadow: '0 4px 10px 0 rgba(134, 144, 156, 0.20)',overflowY: 'hidden'}}>
         <DataTable
            dataFormId='workflow-WorkflowTrackingList'
            formReady={formReady}
            dataReady={dataReady}
            contextPath={"workflow"}
            closeSelection={true}
            adSearchTerm={state.adSearchTerm}
            pageSize={20}
            minusY={20}
            autoScroll={true}
        />
      </div>
    )
}

defineExpose({
})
</script>

<style lang="less">
</style>