<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {openCustDetailPage} from "@/hooks/useAfterApiHook";

let _this  = getCurrentInstance().proxy;
let insThis = {};
const props = defineProps(['param',"contractNo"])
const state = reactive({
})

const formReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.setColFixed(['procId'],'left')
}

const dataReady = (voList) =>{
  insThis.voList = voList;
  const projNameFunction = {
    code: "contractNo",
    cb: (text, record, i) => {
      return (
          <a onClick={() => goToContract(record)}>{text}</a>
      )
    }
  }
  const clickProjNoFunction = {
    code: "projNo",
    cb: (text, record, i) => {
      return (
          <a onClick={() => clickProjName(record)}>{text}</a>
      )
    }
  }
  const clickCustNameFunction = {
    code: "custName",
    cb: (text, record, i) => {
      return (
          <a onClick={() => clickCustName(record)}>{text}</a>
      )
    }
  }
  const clickPerformanceSharingFunction = {
    code: "procId",
    cb: (text, record, i) => {
      return (
          <a onClick={() => clickPerformanceSharing(record)}>{text}</a>
      )
    }
  }
  voList.setColumnTemplate(projNameFunction.code, projNameFunction.cb);
  voList.setColumnTemplate(clickProjNoFunction.code, clickProjNoFunction.cb);
  voList.setColumnTemplate(clickCustNameFunction.code, clickCustNameFunction.cb);
  voList.setColumnTemplate(clickPerformanceSharingFunction.code, clickPerformanceSharingFunction.cb);
}
// 跳转合同详情
const goToContract = (record) => {
  _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
    contractApplyId: record.contractApplyId,
    contractStage: record.contractStage,
    contractId: record.contractId,
    supplierId: record.supplierId,
    projManageId: record.pmId,
    custName: record.custName,
    projNo: record.projNo,
    contractNo: record.contractNo,
    custId: record.custId,
  });
}
// 跳转项目台账
const clickProjName=(record)=>{
  const workflowTask = {
    // 写死这个参数是为了在项目台账查看项目详情时能默认展示信审信息和评审记录表信息
    taskDefKey : "manageCreditFlowXXXX"
  };
  _this.$rest.get(`/credit/getProcId/${record.projNo}`, {},undefined,'pre').then(res =>{
    _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjectDetail', {
      projManageId: record.projManageId,
      projNo:record.projNo,
      procId: res,
      workflowTask,
      readOnly: true
    })
  });
}
// 跳转客户详情
const clickCustName = (record) => {
  openCustDetailPage(_this, record.custId);
}
// 跳转业绩分成详情
const clickPerformanceSharing = (record) => {
  _this.$rest.get(`/workflow/query/getWorkflowTaskHistoryByProcId/${record.procId}`, {}, {}, 'workflow').then(res=>{
    _this.$flexTabs.open('业绩分成详情', 'Common/Workflow/TaskProcess/HistTaskPage', {
      record:{taskId:res.data[0].taskId},
      procId: record.procId,
      contextPath:'after',
    },res.data[0].taskId);
  })
  // _this.$flexTabs.open('业绩分成详情', 'After/PerformanceSharing/PerformanceSharingApply', {
  //   procId: record.procId,
  // });
}
const render = () => {
  return <div>
    <DataTable
        dataFormId="performance-PerformanceSharingRecordList"
        contextPath={'after'}
        formReady={formReady}
        dataReady={dataReady}
        params={{contractNo:props.contractNo}}
        pageSize={10}
    />
  </div>;
}

</script>
<style lang='less'>
</style>
