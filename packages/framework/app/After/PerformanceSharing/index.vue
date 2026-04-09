<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {openCustDetailPage} from "@/hooks/useAfterApiHook";
import PerformanceSharingRecordList from './PerformanceSharingRecordList.vue'
import { useAppStore } from '@/stores/app'
const store = useAppStore()
const activeTabId = store.activeTabId

let _this  = getCurrentInstance().proxy;
let insThis = {};
const props = defineProps(['param'])
const state = reactive({
})

const formReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.setColFixed(['contractNo'],'left')
  insThis.voList.setColFixed(['operation'],'right')
  insThis.voList.addButton([{
    name: "业绩分成调整",
    type: "primary",
    permissionCode: "B560",
    onClick: openPerformanceSharing,
  },{
    name: '导出',
    icon: 'Icon-Btn-Download-4',
    onClick: ()=>exportExcel(),
  }]);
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
  voList.setColumnTemplate(projNameFunction.code, projNameFunction.cb);
  voList.setColumnTemplate(clickProjNoFunction.code, clickProjNoFunction.cb);
  voList.setColumnTemplate(clickCustNameFunction.code, clickCustNameFunction.cb);
  insThis.voList.setColumnTemplate('operation', (text, record, i) => {
      return (<div>
        <a onClick={() => handleShowRecord(record)}>操作记录</a>
      </div>);
  });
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
// 导出Excel
const exportExcel = () => {
  insThis.voList.setParams({exportFlag:'NoSum'})
  insThis.voList.exportExcel(true, '业绩分成_' + _this.$dayjs(new Date()).format('YYYYMMDD') + '.xlsx',undefined, undefined,undefined,'PerformanceSharingHander');
  insThis.voList.setParams({exportFlag:'YesSum'})
}
/** 查看操作明细 */
const handleShowRecord = (record) => {
  _this.$openModal(<PerformanceSharingRecordList contractNo={record.contractNo}/>, {
    title: '查看合同操作明细',
    width: '88%',
    defaultButton: true,
    getContainer: () => document.getElementById(activeTabId),
    onOk: (modal, component, btn) => {modal.close()}
  });
}

const openPerformanceSharing = () => {
  insThis.voList.invoke("startWorkFlow").then((data) => {
    if (data && data.record.taskId) {
      _this.$flexTabs.open("业绩分成详情", "After/PerformanceSharing/PerformanceSharingFlowProcessor", {...data,});
    }
  }).catch(err => {
    _this.$Message.error(err.message)
  });
};

const render = () => {
  return <div>
    <DataTable
        dataFormId="performance-PerformanceSharingList"
        contextPath={'after'}
        formReady={formReady}
        dataReady={dataReady}
        pageSize={20}
        enableTotal
    />
  </div>;
}

</script>
<style lang='less'>
</style>
