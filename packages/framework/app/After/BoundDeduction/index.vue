<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;
const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '发起抵扣',
    type: "primary",
    onClick: deduction,
  }]);
}

onMounted(() => {
  console.log("每个tab页的id·······")
  console.log(props.param.__id)
})

/**
 * 发起抵扣
 */
const deduction = () => {
  const selectedRows = _this.volist.getSelectedRows()
  if (selectedRows.length > 0) {
    if (selectedRows.length > 1) {
      _this.$Message.info('仅支持选择一条数据');
      return;
    }
    const bizContractNo = selectedRows[0].contractNo
    const contractId = selectedRows[0].contractId
    _this.volist.invoke('launch', {
      bizContractNo,
      contractId
    }).then((value) => {
      _this.$flexTabs.open('期末保证金抵扣流程', 'After/BoundDeduction/BoundDeductionProcessor', {
        record: {
          taskId: value.taskId,
          taskName: value.taskName,
          procInstId: value.procInstId,
          procId: value.procId,
          bizContractNo,
          boundDeuctionId: value.boundDeuctionId,
          contractId: value.contractId
        }, preId: props.param.__id,
      });
    }).catch(e => {
      console.log('发起期末保证金抵扣流程发生错误', e);
      _this.$Modal.error({
        title: '发起期末保证金抵扣流程发生错误',
        content: e.message
      });
    })
  } else {
    _this.$Modal.info({
      title: '消息提醒',
      content: '请选中要操作的数据!'
    });
  }
}
const render = () => {
  return <div>
    <DataTable dataFormId="bounddeduction-endOfBoundDeductionList"
      formReady={formReady}
      selectionType="multiple"
      contextPath="after"
      pageSize={20}
      autoScroll={true}
    />
  </div>;
}
</script>