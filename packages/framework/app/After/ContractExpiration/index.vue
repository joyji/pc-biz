<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

let _this  = getCurrentInstance().proxy;
const props = defineProps(['param']);

const state = reactive({})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    [
      {
        name: "合同结束",
        type: "primary",
        onClick: contractEnd,
        permissionCode: "B432"
      },
      {
        name: "导出",
        onClick: exportData
      }
    ]
  )
}

const dataReady = (voList) => {
};

const contractEnd = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length > 0 && selectedRows.length === 1) {
    const taskNofinishNum = selectedRows[0].taskNofinishNum
    const bizForm = selectedRows[0].bizForm
    const invoiceStatus = selectedRows[0].invoiceStatus
    if (bizForm === 'DirectLease' && (invoiceStatus === 'PartObtained' || invoiceStatus === 'UnObtained')) {
      _this.$Message.info("发票未全部取得，不可发起！");
      return;
    }

    if (taskNofinishNum > 0) {
      _this.$Modal.confirm({
        title: '合同到期结束',
        content: '开票任务尚未处理完成，请确认是否继续发起流程！',
        onOk: () => {
          launch(selectedRows)
        },
        onCancel() {

        }
      })
    } else {
      launch(selectedRows)
    }
  } else {
    _this.$Message.info("请选中要操作的数据");
  }
}

const launch = (selectedRows) => {
  const contractId = selectedRows[0].contractId

  _this.voList.invoke('launch', {
    contractId
  }).then((value) => {
    if (value.procFinish === null || value.procFinish === undefined || value.procFinish === 'presubmit'){
      _this.$flexTabs.open('合同到期结束流程', 'After/ContractExpiration/ContractExpirationProcessor', {
        record: {
          taskId: value.taskId,
          procInstId: value.proc_inst_id,
          procId: value.proc_id,
          contractExpirationId: value.contractExpirationId,
          contractId: value.contractId,
          contractApplyId: selectedRows[0].contractApplyId,
          readOnly:false
        }, preId: props.param.__id,
      });
    }else{
      _this.$flexTabs.open('合同到期结束流程', 'Common/Workflow/TaskProcess/HistTaskPage', {
        record: {
          taskId: value.taskId,
          procInstId: value.proc_inst_id,
          procId: value.proc_id,
          contractExpirationId: value.contractExpirationId,
          contractId: value.contractId,
          contractApplyId: selectedRows[0].contractApplyId,
          readOnly:true
        }, preId: props.param.__id,
      });
    }
  }).catch(e => {
    _this.$Message.error(e.message);
  })
}

const exportData = () => {
  _this.voList.exportExcel(true, '合同到期结束.xlsx');
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _render = () => {
  return (
    <DataTable
      dataFormId="contractexpiration-list"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      autoScroll={true}
      pageSize={20}
      params={{}}
    />
  )
}
</script>
