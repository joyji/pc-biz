<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { DataTable, Message, Modal, Fieldset } from "@amix/components";
import env from "@/../app/Prod/env";
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  brandId: String,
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

const viewFlow = async (record) => {
  let flowName='品牌评级审批';
  let url = "Prod/Library/Brand/Progress/BrandRatingProcessor";
  if (record.optionType==='Change'){
    flowName='品牌变更'
    url = "Prod/Library/Brand/Progress/BrandRatingChangeProcessor";
  }
  const userId = _this.$cache.getUser().id
  const taskId = record.taskId;
  let isAssignee = false;
  await _this.$rest.get(`/workflow/query/workflowTask/${taskId}`,undefined,undefined,'workflow')
      .then((res) => {
        let data = {}
        if(res.code=='00000000'){
          data = res.data
        }
        if (data.assignee !== null && data.assignee === userId && data.finishTime==null) {
          isAssignee = true;
        }
  });
  if (isAssignee){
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
    _this.$flexTabs.open(flowName, 'Common/Workflow/TaskProcess/HistTaskPage', {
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
  // let recordId=record.brandRecordId
  // if (record.optionType==='Change'){
  //    recordId=record.oldBrandRecordId
  // }
  _this.$flexTabs.open("品牌详情", "Prod/Library/Brand/BrandHisDetail", {
    brandRecordId: record?.brandRecordId,
    brandId: record?.brandId,
    approvalStatus: record?.approvalStatus,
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
          dataFormId="brand-OperationHistoryList"
          params={{brandId:props.brandId }}
          formReady={formReady}
          dataReady={dataReady}
          pageSize={15}
          contextPath={'Prod'}
        />
      </Fieldset>
    </div>
  );
};
</script>

<style lang="less"></style>
