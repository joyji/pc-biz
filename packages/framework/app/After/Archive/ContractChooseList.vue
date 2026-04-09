<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const props = defineProps({
  contractStatus: String,
  close: Function
})
const _this = getCurrentInstance().proxy;
_this.projNameFunction = {
  code: "projName",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickProjName(record)}>{text}</a>
    )
  }
}
_this.contractNoFunction = {
  code: "contractNo",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickContractNo(record)}>{text}</a>
    )
  }
}
const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.setColumnTemplate(_this.projNameFunction.code, _this.projNameFunction.cb);
  _this.volist.setColumnTemplate(_this.contractNoFunction.code, _this.contractNoFunction.cb);
};



const addContractArchiveApply = (cb) => {
  return new Promise((resolve, reject) => {
    const row = _this.volist.getSelectedRow();
    _this.$rest.post("/contractArchive/startContractArchiveFlow", {
      'contractId': row.contractId
    },null,'after').then(result => {
      if (result) {
        resolve(result);
      } else {
        resolve(false);
      }
    }).catch(e => {
      reject(e);
    });
  });
}


const getSelectedRow = () => {
  return _this.volist.getSelectedRow();
}
// TODO 跳转项目台账
const clickProjName = (record) => {
  
  _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjCreditMainPage', {
    projManageId: record.projManageId,
    readOnly: true
  })
  props.close && props.close()
}
// TODO 跳转合同台账
const clickContractNo = (record) => {
  _this.$rest
      .get("/contract/verifyContractStage", {
        contractId: record.contractId
      },undefined,"after")
      .then((res) => {
        const data = res.data;
        _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
          contractApplyId: data.contractApplyId,
          contractStage: data.contractStage,
          contractId: data.contractId,
          supplierId: data.supplierId,
          projManageId: data.projManageId,
          custName: data.custName,
          projNo: data.projNo,
          contractNo: data.contractNo,
          custId: data.custId,
        });

      })
      .catch((error) => {
        // 处理异常
        console.error(error)
        _this.$Message.error(error.message)
      });
      props.close && props.close()
}

const render = () => {
  return (<DataTable
      dataFormId="contract-ContractChooseList"
      formReady={formReady}
      params={{
        contractStatus: props.contractStatus
      }}
      contextPath={"after"}
  />)
}

defineExpose({
  addContractArchiveApply,
  getSelectedRow
})

</script>
<style lang="less">

</style>
