<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>

let _this  = getCurrentInstance().proxy;
let insThis = {}
const props = defineProps(['repaymentCustId']);

const formReady = (voList) => {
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

  voList.setColumnTemplate(projNameFunction.code, projNameFunction.cb);
  voList.setColumnTemplate(clickProjNoFunction.code, clickProjNoFunction.cb);
}

const dataReady = (voList) => {
  insThis.voList = voList;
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

const _render = () => {
  return (
      <div>
        <DataTable
          dataFormId="contractledger-OverdueContractList"
          formReady={formReady}
          dataReady={dataReady}
          simpleTable={true}
          params={{ custId: props.repaymentCustId }}
          contextPath={"after"}
        />
      </div>
  )
}
</script>
