<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>

import InvoiceInformationInfo from "./InvoiceInformationInfo.vue";
import { download } from "@/lib/rest";

let _this = getCurrentInstance().proxy;

const props = defineProps(["taskId"]);

const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: "修改",
      type: "primary",
      icon: "gy-edit",
      selectBind: true,
      onClick: editInvoiceInfo,
    },
    {
      name: "提交",
      type: "primary",
      icon: "Icon-Btn-Submit-2",
      selectBind: true,
      onClick: submitRedrush,
    },
  ]);

  // 若开具的为电子票据，点击该页面的发票号可以下载电子文件。 
  _this.voList.setColumnTemplate('invoiceNo', (text, record, i) => {
    if (record.invoiceCategory === "invoicetype7" || record.invoiceCategory === "invoicetype8" || record.invoiceCategory === "invoicetype9" || record.invoiceCategory === "invoicetype10") {
      return <div>
        <a onClick={() => downloadInvoice(record)}>{text}</a>
      </div>;
    } else {
      return <span>{text}</span>
    }
  });
};

const downloadInvoice = (record) => {
  if (record.invoiceFileId) {
    _this.$rest.download(`/fnat/invoiceTask/downloadInvocieByInvoiceId/${record.invoiceId}`, "post", {}, undefined, 'default', 'after');
  } else {
    _this.$Message.error("未获取到电子文件！");
  }
}

const editInvoiceInfo = () => {
  const row = _this.voList.getSelectedRow();
  if (row.isSubmit === "Y") {
    _this.$Message.error("请选择未提交的发票进行作废红冲操作！");
    return;
  }

  console.log(row);

  _this.$openModal(<InvoiceInformationInfo invoiceId={row.invoiceId} />, {
    title: "修改发票信息",
    defaultButton: true,
    width: "55%",
    onOk: (modal, component, btn) => {
      _this.$openLoading('保存中...', 2000);
      component.saveData().then((result) => {
        _this.$Message.success("修改成功！");
        _this.$closeLoading()
        modal.close();
        tableRefresh();
      }).catch((error) => {
        _this.$Message.error(error.message || "修改失败！");
        but.setDisabled(false);
        _this.$closeLoading()
      });
    },
  });
};

const submitRedrush = () => {
  const row = _this.voList.getSelectedRow();
  if (!row.isReopen) {
    _this.$Message.error("请先维护是否需要重开，在进行提交操作！");
    return;
  }
  if (row.isSubmit === "Y") {
    _this.$Message.error("请选择未提交的发票进行作废红冲操作！");
    return;
  }
  _this.$rest.post(`/fnat/invoiceTask/submitRedrush`, { redrushId: row.redrushId }).then((value) => {
    if (value && value.code === "00000000") {
      _this.$Message.success("提交成功！");
      tableRefresh();
    } else {
      _this.$Message.error(value.msg || "提交失败！");
    }
  }).catch((error) => {
    _this.$Message.error(error.message || "提交失败！");
  });
};

const tableRefresh = () => {
  _this.voList.refresh();
};

const _render = () => {
  return (
    <div>
      <DataTable
        dataFormId="fnat-InvoiceInformationList"
        formReady={formReady}
        contextPath="after"
        params={{ taskId: props.taskId }}
      />
    </div>
  );
};

defineExpose({});
</script>
