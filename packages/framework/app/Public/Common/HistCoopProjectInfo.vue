<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps({
  readOnly: Boolean,
  custId: Array,//承租人客户编号+实控人客户编号
  close: Function,
});

let _this = getCurrentInstance().proxy;

const creditListFormReady = (voList) => {
  _this.creditList = voList
  _this.creditList.setColumnTemplate("projNo", (text, record, index) => {
    return (
        <a onClick={() =>goDetail(record)}>{text}</a>
    )
  });
}

const creditListGuaranteeFormReady =  (voList) => {
  _this.creditListGuarantee = voList
  _this.creditListGuarantee.setColumnTemplate("projNo", (text, record, index) => {
    return (
        <a onClick={() =>goDetail(record)}>{text}</a>
    )
  });
}

const goDetail=(record)=>{
  _this.$rest.post(`/credit/checkToDetailAuth/${record.projNo}`, {},undefined,'pre').then(res =>{
    if(res && res.data) {
      const workflowTask = {
        // 写死这个参数是为了在项目台账查看项目详情时能默认展示信审信息和评审记录表信息
        taskDefKey: "manageCreditFlowXXXX"
      };
      _this.$rest.get(`/credit/getProcId/${record.projNo}`, {}, undefined, 'pre').then(res => {
        _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjectDetail', {
          projManageId: record.projManageId,
          projNo:record.projNo,
          procId: res,
          workflowTask,
          readOnly: true
        })
        props.close&&props.close()
      });
    }else{
      _this.$Message.error('您尚未具备查看权限！')
    }
  }).catch(e=>{
    _this.$Message.error(e.message)
  })
}


const contractListFormReady = (voList) => {
  voList.setColumnTemplate("contractNo", (text, record, index) => {
    return (
      <a onClick={() => goContractDetail(record)}>{text}</a>
    )
  });
}

const goContractDetail = (record) => {
  _this.$rest.post(`/contractLedger/checkContractAuth/${record.contractNo}`, {}, undefined, 'after').then(res => {
    if (res && res.data) {
      _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
        contractApplyId: record.contractApplyId,
        contractStage: 1,
        contractId: record.contractId,
        supplierId: record.supplierId,
        // projNo: record.projNo,
        // projManageId: record.pmId,
        // custName: record.custName,
        // contractNo: record.contractNo,
        // custId: record.custId
      });
      props.close && props.close()
    } else {
      _this.$Message.error('未拥有权限！')
    }
  })
}

const render = () => {
  return (
    <div class="pnlHisCoopProj">
      <Fieldset legend={"全量项目"} showArrow={true}>
        <DataTable
          dataFormId="credit-CreditList"
          formReady={creditListFormReady}
          params={{ custId: props.custId }}
          contextPath={'pre'}
          disableAutoScroll={true}
        />
      </Fieldset>
      <Fieldset legend={"已起租合同风险敞口"} showArrow={true}>
        <DataTable
          dataFormId="public-HistContractList"
          params={{ custId: props.custId }}
          formReady={contractListFormReady}
          contextPath={'after'}
          disableAutoScroll={true}
        />
      </Fieldset>
      <Fieldset legend={"实收租金本金"} showArrow={true}>
        <DataTable
          dataFormId="public-HistContractRentList"
          params={{ custId: props.custId }}
          formReady={contractListFormReady}
          contextPath={'after'}
          disableAutoScroll={true}
        />
      </Fieldset>
      <Fieldset legend={"实际退还或抵扣保证金"} showArrow={true}>
        <DataTable
          dataFormId="public-HistContractMarginList"
          params={{ custId: props.custId }}
          formReady={contractListFormReady}
          contextPath={'after'}
          disableAutoScroll={true}
        />
      </Fieldset>
      <Fieldset legend={"担保风险敞口"} showArrow={true}>
        <DataTable
          dataFormId="credit-CreditList_Guarantee"
          params={{ custId: props.custId }}
          formReady={creditListGuaranteeFormReady}
          contextPath={'pre'}
          disableAutoScroll={true}
        />
      </Fieldset>
    </div>
  );
};
</script>
<style lang="less">
.pnlHisCoopProj {
  .ant-table-body {
    min-height: initial !important;
  }
}
</style>