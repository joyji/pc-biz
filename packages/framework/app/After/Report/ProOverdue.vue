<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { utils } from '@amix/tools';
const {formatDate} = utils;

const _this = getCurrentInstance().proxy;
const state = reactive({});

const adSearchFun = (value)=>{
//   if (value.maxDayStart?.value <= 0 || value.maxDayEnd?.value <= 0 ) {
//     _this.$Message.error('必须为正数');
//     return;
//   }
//   if (value?.maxDayStart?.value && value?.maxDayEnd?.value && value.maxDayStart.value >= value.maxDayEnd.value) {
//     _this.$Message.error('起始天数应小于结束天数');
//     return;
//   }
//
//   if (value?.startDateStart?.value && value?.startDateEnd?.value && new Date(value.startDateStart.value) >= new Date(value.startDateEnd.value)) {
//     _this.$Message.error('起始日期应小于结束日期');
//     return;
//   }
//   // if (value && new Date(value) < Date.now() - 8.64e7) {
}

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: '导出',
      onClick: exportExcel,
    },
  ]);

  _this.voList.setColFixed(['contractNo', 'custCode', 'repaymentCustName'], "left");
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

// const clickCustName = (record) => {
//   openCustDetailPage(_this, record.custId);
// }

// 客户逾期_#导出时间#
const exportExcel = () => {
  const allSelctedRows = _this.voList.getAllSelectedRows();
  let date = formatDate(new Date(),"yyyyMMddhhmmss");
  if (allSelctedRows.length) {
    _this.voList.exportExcel(true, '项目逾期日报表_'+date+'.xlsx', allSelctedRows, 'ASYNC', undefined, undefined, 50000);

  } else {
    _this.voList.exportExcel(true, '项目逾期日报表_'+date+'.xlsx', undefined, 'ASYNC', undefined, undefined, 50000);
  }
  // if (allSelctedRows.length) {
  //   _this.voList.exportExcel(true, '项目逾期日报表_'+date+'.xlsx', allSelctedRows);
  // } else {
  //   _this.voList.exportExcel(true, '项目逾期日报表_'+date+'.xlsx');
  // }

}

const render = () => {
  return (
      <DataTable
          dataFormId="businessreport-ProOverdueList"
          formReady={formReady}
          contextPath="after"
          pageSize={20}
          autoScroll={true}
          hiddenTooltipColumns={'last_feedback'}
          adSearchFun={adSearchFun}

      />
  )
}

defineExpose({
  _this
})
</script>
