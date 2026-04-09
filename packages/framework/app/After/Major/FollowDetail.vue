<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { useAppStore } from "@/stores/app";
import { Modal, DataTable } from '@amix/components/src/index';
import { openCustDetailPage } from '@/hooks/useAfterApiHook'
const _this = getCurrentInstance().proxy;

const props = defineProps(['taskId', 'modalClose']);

const store = useAppStore();


const modalFormReady = (modalList) => {
    _this.modalList = modalList;
    _this.modalList.setColumnTemplate("procNo", (text, record, i) => {
        return <a onClick={() => goToProcessPage(record)} >{text} </a>
    });
}


const goToProcessPage = (record) => {
    getTaskId(record, () => {
        let url = ''
        if (record.approveStatus !== 'presubmit' || record.createdBy !== _this.$cache.getUser().id) {
            url = 'Common/Workflow/TaskProcess/HistTaskPage'
        } else {
            url = 'After/Major/Detail/Processor/MajorEventApproveFlowProcessor'
        }
        _this.$flexTabs.open("重大事项审批流程", url, { record, indexRefresh: _this.modalList.refresh, preId: _this.$param().__id })
        props.modalClose && props.modalClose();
    })

}

const closeTab = () => {
    const activeTabId = store.activeTabId
    _this.$flexTabs.close(activeTabId);
}

const getTaskId = (record, callback) => {
    _this.modalList.invoke('getTaskId', { ...record }).then((res) => {
        if (res) {
            record.taskId = res;
            callback && callback(record);
        }
    })
}

const render = () => {
    return (<DataTable
        dataFormId="major-followDetail"
        hiddenSerial={true}
        formReady={modalFormReady}
        params={{ taskId: props.taskId }}
        contextPath="after"
        pageSize={20}
        autoScroll={true}
    />)
}
</script>