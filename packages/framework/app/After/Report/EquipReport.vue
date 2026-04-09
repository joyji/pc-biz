<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { utils } from '@amix/tools';
// import {openCustDetailPage} from "@/hooks/useAfterApiHook";
const {formatDate} = utils;

const _this = getCurrentInstance().proxy;
const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: '导出',
      onClick: exportExcel,
    },
  ]);
  _this.voList.setColFixed(['contractId', 'contractNo', 'custName'], "left");
}
// const dataReady = (voList) => {
//   const projNameFunction = {
//     code: "contractNo",
//     cb: (text, record, i) => {
//       return (
//           <a onClick={() => goToContract(record)}>{text}</a>
//       )
//     }
//   }
//   const clickProjNoFunction = {
//     code: "projNo",
//     cb: (text, record, i) => {
//       return (
//           <a onClick={() => clickProjName(record)}>{text}</a>
//       )
//     }
//   }
//   const clickCustNameFunction = {
//     code: "custName",
//     cb: (text, record, i) => {
//       return (
//           <a onClick={() => clickCustName(record)}>{text}</a>
//       )
//     }
//   }
//   voList.setColumnTemplate(projNameFunction.code, projNameFunction.cb);
//   voList.setColumnTemplate(clickProjNoFunction.code, clickProjNoFunction.cb);
//   voList.setColumnTemplate(clickCustNameFunction.code, clickCustNameFunction.cb);
// }
//
// const goToContract = (record) => {
//   _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
//     contractStage: 1,
//     contractNo: record.contractNo,
//     contractApplyId: record.contractApplyId,
//     contractId: record.contractId,
//     supplierId: record.supplierId,
//     projManageId: record.pmId,
//     custName: record.custName,
//     projNo: record.projNo,
//   });
// }
//
// const clickProjName=(record)=>{
//   const workflowTask = {
//     // 写死这个参数是为了在项目台账查看项目详情时能默认展示信审信息和评审记录表信息
//     taskDefKey : "manageCreditFlowXXXX"
//   };
//   _this.$rest.get(`/credit/getProcId/${record.projNo}`, {},undefined,'pre').then(res =>{
//     _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjectDetail', {
//       projManageId: record.projManageId,
//       projNo:record.projNo,
//       procId: res,
//       workflowTask,
//       readOnly: true
//     })
//   });
// }
//
// const clickCustName = (record) => {
//   openCustDetailPage(_this, record.custId);
// }

// 租赁物台账_#导出时间#
const exportExcel = () => {
  const allSelctedRows = _this.voList.getAllSelectedRows();
  let date = formatDate(new Date(),"yyyyMMddhhmmss");
  if (allSelctedRows.length) {
    _this.voList.exportExcel(true, '租赁物台账_'+date+'.xlsx', allSelctedRows,'ASYNC', undefined, undefined, 50000);
  } else {
    _this.voList.exportExcel(true, '租赁物台账_'+date+'.xlsx',undefined,'ASYNC', undefined, undefined, 50000);
  }
}

const render = () => {
  return (
      <DataTable
          dataFormId="businessreport-EquipInfoLedger"
          formReady={formReady}
          contextPath="after"
          pageSize={20}
          autoScroll={true}
      />
  )
}

defineExpose({
  _this
})
</script>
