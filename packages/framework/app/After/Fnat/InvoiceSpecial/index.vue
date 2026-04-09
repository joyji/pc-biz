<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;

const props = defineProps({});

const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: "特殊开票申请",
      type: "primary",
      selectBind: true,
      permissionCode: "B294",
      onClick: startSpecialApply
    },
    {
      name: "清除特殊开票任务",
      type: "primary",
      selectBind: true,
      permissionCode: "B295",
      onClick: clearSpecialInvoice
    }
  ]);
};
/** 特殊开票申请 */
const startSpecialApply = () => {
  const row = _this.voList.getSelectedRow();

  _this.voList.invoke("startWorkflow", row).then((value) => {
    if (value) {
      _this.$flexTabs.open('特殊开票申请详情', 'After/Fnat/InvoiceSpecial/InvoiceSpecialApplyProcessor', {
        record: { taskId: value }, preId: _this.$param().__id
      });
      tableRefresh && tableRefresh();
    }
  }).catch((error) => {
    _this.$Modal.info({ content: error.message || error });
  });
}
/** 清除特殊开票任务 */
const clearSpecialInvoice = () => {
  const row = _this.voList.getSelectedRow();

  _this.$rest.post(`/fnat/invoiceSpecial/clearSpecialInvoice`, { contractId: row.contractId }, null, 'after').then((value) => {
    if (value && value.code === "00000000") {
      _this.$Message.success("清除特殊开票任务成功！");
    } else {
      _this.$Message.error(value.msg || "清除特殊开票任务失败！");
    }
    tableRefresh();
  }).catch((error) => {
    _this.$Message.error(error.message || "清除特殊开票任务失败！");
  });
}

const tableRefresh = () => {
  _this.voList.refresh();
};


const _render = () => {
  return (
    <DataTable
      dataFormId="fnat-InvoiceSpecialList"
      formReady={formReady}
      contextPath="after"
      pageSize={20}
      params={{}}
      autoScroll={true}
    />
  );
};
</script>
