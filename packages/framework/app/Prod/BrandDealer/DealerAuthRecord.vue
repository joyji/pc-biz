<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {DataTable, Fieldset, Tabs} from "@amix/components";
import env from "../env";
const _this = getCurrentInstance().proxy;
const props = defineProps({
  brandId: String,
  param: Object
});

const formReady=(voList)=>{
  _this.voList=voList;
  _this.voList.setColumnTemplate('procId',(text,record,i)=>{
    return <a onClick={() => viewFlow(record)}>{text}</a>;
  })

}
const viewFlow=(record)=>{
  let approveStatus=record.approveStatus;
  if (approveStatus==='presubmit'||(approveStatus==='returned'&&record.taskDefKey==='BrandDealerFlow_001')){
    _this.$flexTabs.open('品牌经销商', 'Prod/BrandDealer/Detail/Processor/BrandDealerApplyProcessor', {
      record: {
        taskId: record.taskId,
        procInstId: record.procInstId,
        procDefId: record.procDefId,
        pageParam: record.pageParam
      },
      contextPath: 'Prod',
      preId: record._key
    });
  }else {
    _this.$flexTabs.open('品牌经销商', 'Common/Workflow/TaskProcess/HistTaskPage', {
      record: {
        taskId: record.taskId,
        procInstId: record.procInstId,
        procDefId: record.procDefId,
        pageParam: record.pageParam
      },
      contextPath: 'Prod',
      preId: record._key
    });
  }
}
const dataReady=()=>{

}
const _render = () => {
  return (
          <DataTable
              dataFormId="branddealer-DealerAuthRecord"
              formReady={formReady}
              dataReady={dataReady}
              autoScroll={true}
              pageSize={20}
              contextPath={'Prod'}
          />
  );
}
</script>
