<template>
  <component :is="_renderPayAnother"></component>
</template>

<script lang="jsx" setup>

import { DetailInfo } from "@amix/components";

let _this  = getCurrentInstance().proxy;

const props = defineProps({});

const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: "转人工处理",
      type: "primary",
      icon: "Icon-Btn-Add-2",
      selectBind: true,
      permissionCode: "B261",
      onClick: changeManual,
    },
    {
      name: "导出Excel",
      type: 'secondary',
      icon: "Icon-Btn-Download-4",
      permissionCode: "B262",
      onClick: exportExcel,
    },
  ]);

  // 关联虚拟账户信息
  _this.voList.setColumnTemplate("virtualAccountNo", (text, record, i) => {
    return <a onClick={() => showDetail(record.virtualAccountNo)}>{text}</a>;
  });
};

const showDetail = (virtualAccountNo) => {
  _this.$openModal(
    <DetailInfo
      dataFormId="fund-VirtualAccountInfo"
      params={{ virtualAccountNo: virtualAccountNo }}
      contextPath="after"
    />,
    {
      title: "虚拟账号详情",
      defaultButton: true,
      onOk: (modal, component, btn) => {
        modal.close();
      },
    }
  );
};

const changeManual = () => {
  const row = _this.voList.getSelectedRow();

  if (row.isManual === 'Y') {
    _this.$Message.error("该流水已转人工！");
    return;
  }

  if (row.verificationStatus === "Verificationing" || row.verificationStatus === "Verificationed" || row.verificationStatus === "RedRushing") {
    _this.$Message.error("操作失败！该流水无需转人工!");
    return;
  }

  _this.$Modal.confirm({
    title: "提示",
    content: "转人工不可逆，请谨慎操作！", // 删除提示
    onOk: () => {
      _this.$rest
        .post(`/fund/statement/changeManual`, [row.statementId])
        .then((data) => {
          if (data) {
            _this.$Message.success("转人工处理成功！");
          }
          tableRefresh();
        })
        .catch((error) => {
          _this.$Message.error(error.message || "转人工处理失败");
        });
    },
    onCancel: () => { },
  });
};

const exportExcel = () => {
  _this.voList.exportExcel(true, "虚拟账户流水.xlsx");
};

const tableRefresh = () => {
  _this.voList.refresh();
};

const _renderPayAnother = () => {
  return (
    <DataTable
      dataFormId="fund-VirtualAccountStatementList"
      formReady={formReady}
      contextPath="after"
      params={{}}
      pageSize={20}
      autoScroll={true}
      distinctAutoSearch={true}
    />
  );
};
</script>
