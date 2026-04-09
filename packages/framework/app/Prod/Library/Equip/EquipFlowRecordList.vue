<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
const _this = getCurrentInstance().proxy;
const props = defineProps(['param']);


const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnTemplate('procId', (text, record, i) => {
    return <a onClick={() => viewFlow(record)}>{text}</a>;
  });
};

const viewFlow = async(record) => {
  let flowName='设备入库';
  let url = 'Prod/Library/Equip/Progress/EquipStorageProcessor';
  if (record.flowName==='Change'){
    flowName='设备变更';
    url = 'Prod/Library/Equip/Processor/EquipChangeProcessor';
  }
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
  if(isAssignee && (workflowStatus !== 'completed' && workflowStatus !== 'reject' && workflowStatus !== 'abolished')){
    _this.$flexTabs.open(flowName, url, {
      record: {
        taskId: record.taskId,
        procInstId: record.procInstId,
        procDefId: record.procDefId,
        pageParam: record.pageParam
      },
      preId: props.param.__key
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


const render = () => {
  return (
      <DataTable
          dataFormId="equip-EquipFlowRecordList"
          formReady={formReady}
          saveMessageEnable={false}
          contextPath={'Prod'}
          pageSize={20}
          autoScroll={true}
      />
  );
};

</script>

<style lang="less"></style>
