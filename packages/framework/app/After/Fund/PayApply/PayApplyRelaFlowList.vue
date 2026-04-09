<template>
  <component :is="_renderPyamentRelaFlowList"></component>
</template>

<script lang="jsx" setup>

import { Notify, rest } from '@amix/components/src/index';
import * as BaseResolve from '../../../../appframe/Common/Base';


let _this  = getCurrentInstance().proxy;

const props = defineProps(['applyId', 'payId']);

const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnTemplate('procId', (text, record, i) => {
    return <a onClick={() => openApplyDetail(record)}>{text}</a>;
  });
}

const openApplyDetail = (row) => {
  const procId = row.procId;
  if (!procId) {
    Notify.error('未找到流程任务，无法打开页面');
    return;
  }
  const record = {
    taskId: row.taskId
  }
  _this.$flexTabs.open(`${row.procName}`, 'Common/Workflow/TaskProcess/HistTaskPage', {
    record,
    preId: _this.$param().__id
  });
}

const _renderPyamentRelaFlowList = () => {
  return (
    <DataTable
      dataFormId="payapply-PayApplyRelaFlowList"
      formReady={formReady}
      contextPath="after"
      params={{ payId: props.payId, applyId: props.applyId }}
    />
  )
}
</script>
