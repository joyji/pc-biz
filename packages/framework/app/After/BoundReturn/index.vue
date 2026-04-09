<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const _this = getCurrentInstance().proxy;

const props = defineProps(['param']);
const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    [{
      name: '发起付款',
      type: "primary",
      onClick: pay,
    }]
  )
}
const dataReady = (voList) => {
};
const pay = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length > 0) {
    if (selectedRows.length > 1) {
      _this.$Message.info('仅支持选择一条数据');
      return;
    }
    const contractId = selectedRows[0].contractId;
    _this.voList.invoke('launch', {
      contractId
    }).then((value) => {
      if (value.taskDefKey === 'task01') {
        _this.$flexTabs.open('保证金退还流程', 'After/BoundReturn/BoundReturnProcessor', {
          record: {
            taskId: value.taskId,
            procInstId: value.procInstId,
            procId: value.procId,
            bizContractNo: value.bizContractNo,
            payId: value.payId,
            contractId: value.contractId,
            taskDefKey: value.taskDefKey,
            lessorId: value.lessorId,
          }, preId: props.param.__id,
        });
      } else {
        _this.$flexTabs.open('保证金退还流程', 'Common/Workflow/TaskProcess/HistTaskPage', {
          record: {
            taskId: value.taskId,
            procInstId: value.procInstId,
            procId: value.procId,
            bizContractNo: value.bizContractNo,
            payId: value.payId,
            contractId: value.contractId,
            taskDefKey: value.taskDefKey,
            lessorId: value.lessorId,
          }, preId: props.param.__id,
        });
      }

    }).catch(e => {
      console.log('发起保证金退还流程发生错误', e);
      _this.$Modal.error({
        title: '发起保证金退还流程发生错误',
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
const tableRefresh = () => {
  _this.voList.refresh()
}
const _render = () => {
  return (
    <DataTable
      dataFormId="boundreturn-boundreturnList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      params={{}}
      pageSize={20}
      autoScroll={true}
    />
  )
}
</script>
