<template>
  <component :is='render'></component>
</template>
  
<script setup lang='jsx'>


const props = defineProps([]);

const _this  = getCurrentInstance().proxy;

const state = reactive({});

const formReady = async (voList) => {
  _this.voList = voList;
  // 项目经理 R0203 /业务支持岗 R0205 /资产运营经办 R0514 /资产经理 R0503 权限控制按钮显示与否
  voList.addButton([{
    name: '合同提前结束',
    type: 'primary',
    selectBind: true,
    permissionCode: 'B207',
    onClick: doContractTerminate
  }]);
  // 业务合同编号contractNo
  _this.voList.setColumnTemplate('contractNo', (text, record, i) => {
    return <a onClick={() => { toContractDetail(record) }}>{record.contractNo}</a>
  });
  _this.voList.setColFixed(['contractNo', 'contractName'], "left");

}

// 合同详情
const toContractDetail = (record) => {
  _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
    contractApplyId: record.contractApplyId,
    contractStage: '1',
    contractId: record.contractId,
    supplierId: record.supplierId,
    projNo: record.projNo,
  });
}

const doContractTerminate = (e, setArg) => {
  const rows = _this.voList.getSelectedRows();
  setArg && setArg.setLoading(true); // 点击提前结束合同 设置加载状态
  _this.voList.invoke('apply', {
    contractApplyId: rows[0].contractApplyId,
    repaymentCustId:rows[0].repaymentCustId,
    projNo:rows[0].projNo,
    contractNo: rows[0].contractNo
  }).then((value) => {
    setArg && setArg.setLoading(false);
    _this.$flexTabs.open('提前结束流程发起', 'After/ContractTerminate/ContractTerminateProcessor', {
      record: {taskId: value},
      preId: _this.$param().__id,
    });
  }).catch(e => {
    setArg && setArg.setLoading(false);
    if(e.type === "BizException"){
      _this.$Message.error(e.message);
    }else{
      _this.$Message.error('发起提前结束流程发生错误');
    }
  });
}

const render = () => {
  return (<DataTable
      dataFormId="terminate-ContractTerminateList"
      formReady={formReady}
      contextPath="after"
      pageSize={20}
      autoScroll={true}
  />)
}
</script>
  