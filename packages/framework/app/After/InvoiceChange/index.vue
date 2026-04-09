<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>


const props = defineProps([]);

let _this  = getCurrentInstance().proxy;

const formReady = async (voList) => {
  _this.voList = voList;
  voList.addButton([{
    name: '发票变更(单一)',
    type: 'primary',
    permissionCode: "B431",
    selectBind: true,
    onClick: doInvoiceChangeSingle
  }, {
    name: '发票变更(批量)',
    type: 'primary',
    permissionCode: "B547",
    selectBind: true,
    onClick: doInvoiceChangeBatch
  }])
  _this.voList.setColFixed(['contractNo','repaymentCustName'], "left");

}

const doInvoiceChangeBatch = (e, setArg) => {
  const rows = _this.voList.getAllSelectedRows();
  let row=rows[0];
  setArg && setArg.setLoading(true);
  _this.voList.invoke('batchApply', {
    ...row,
    type: "batch"
  }).then((res) => {
    setArg && setArg.setLoading(false);
    _this.$flexTabs.open('开票变更(批量)', 'After/InvoiceChange/Batch/InvoiceChangeBatchProcessor', {
      record: {
        detailId: res.detailId,
        contractNo: res.contractNo,
        taskId: res.taskId,
        procInstId: res.procInstId,
        procId: res.procId,
        taskDefKey: res.taskDefKey,
        status: res.status,
        recordId: res.recordId
      },
      preId: _this.$param().__id
    });
  }).catch(e => {
    setArg && setArg.setLoading(false);
    _this.$Message.error(e.message)
  });
}


const doInvoiceChangeSingle = (e, setArg) => {
  const rows = _this.voList.getAllSelectedRows();
  let row=rows[0];
  setArg && setArg.setLoading(true);
  _this.voList.invoke('singleApply', { ...row, type: "single" }).then((res) => {
    setArg && setArg.setLoading(false);
    _this.$flexTabs.open('开票变更(单一)', 'After/InvoiceChange/InvoiceChangeProcessor', {
      record: {
        taskId: res.taskId,
        contractNo: res.contractNo,
        status: res.status,
        procInstId: res.procInstId,
        procId: res.procId,
        taskDefKey: res.taskDefKey
      },
      preId: _this.$param().__id
    });
  }).catch(e => {
    setArg && setArg.setLoading(false);
    _this.$Message.error(e.message)
  });
}
const render = () => {
  return (<DataTable
    dataFormId="invoicechange-InvoiceChangeDataList"
    formReady={formReady}
    contextPath="after"
    // selectionType="multiple"
    pageSize={20}
    autoScroll={true}
  />)
}
</script>
