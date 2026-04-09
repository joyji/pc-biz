<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { DataTable, Message, Modal, Fieldset } from "@amix/components";
import env from "@/../app/Prod/env";

let _this  = getCurrentInstance().proxy;
const props = defineProps({
  equipId: String,
  param: Object
});
const state = reactive({});

onMounted(() => {});

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnTemplate('viewDetails', (text, record, i) => {
    return <a onClick={() => viewHistory(record)}>{"查看详情"}</a>;
  });
  _this.voList.setColumnTemplate('procId', (text, record, i) => {
    return <a onClick={() => viewFlow(record)}>{text}</a>;
  });
};

const viewFlow = async(record) => {
  const userId = _this.$cache.getUser().id
  const taskId = record.taskId;
  let isAssignee = false;
  let workflowStatus = '';
      await _this.$rest.get(`/workflow/query/workflowTask/${taskId}`,undefined,undefined,'workflow')
      .then((res) => {
        let data = {}
        if(res.code=='00000000'){
          data = res.data
        }
        if (data.assignee !== null && data.assignee === userId) {
          isAssignee = true;
        }
        workflowStatus = data?.workflowProc?.status;
  });

  let flowName='设备入库流程';
  let url = "Prod/Library/Equip/Progress/EquipStorageProcessor";
  if (record.operationType==='Change'){
    flowName='设备变更'
    url = "Prod/Library/Equip/Processor/EquipChangeProcessor";
  }

  if (isAssignee && (workflowStatus !== 'completed' && workflowStatus !== 'reject' && workflowStatus !== 'abolished')){
    _this.$flexTabs.open(flowName, url, {
      record: {
        taskId: record.taskId,
        procInstId: record.procInstId,
        procDefId: record.procDefId,
        pageParam: record.pageParam
      },
      preId: props.param.__id
    });
  }else {
    _this.$flexTabs.open(flowName, "Common/Workflow/TaskProcess/HistTaskPage", {
      record: {
        taskId: record.taskId,
        procInstId: record.procInstId,
        procDefId: record.procDefId,
        pageParam: record.pageParam
      },
      contextPath: 'Prod',
      preId: props.param.__id
    });
  }
}

const viewHistory = (record) => {
  _this.$flexTabs.open("设备详情", "Prod/Library/Equip/EquipHisDetail", {
    equipRecordId: record?.equipRecordId,
    equipId: record?.equipId,
    readOnly: true,
  })
}

const dataReady = (voList) => {
  _this.voList = voList;
};

const render = () => {
  return (
    <div>
      <Fieldset legend={props.header}>
        <DataTable
          dataFormId="equip-OperationHistoryList"
          params={{ equipId: props.equipId}}
          formReady={formReady}
          dataReady={dataReady}
          contextPath={'Prod'}
          pageSize={15}
        />
      </Fieldset>
    </div>
  );
};
</script>

<style lang="less"></style>
