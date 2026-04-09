<template>
  <component :is="_renderPayAnother"></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;

const props = defineProps({});

const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: '设为业务流水',
      type: "primary",
      icon: 'Icon-Btn-Edit',
      selectBind: true,
      permissionCode: "B265",
      onClick: changeStatementType,
    },
    {
      name: '导出Excel',
      type: 'secondary',
      icon: 'Icon-Btn-Download-4',
      permissionCode: "B266",
      onClick: exportExcel,
    },
  ]);
}

const changeStatementType = () => {
  const rows = _this.voList.getSelectedRows();

  const statementIds = rows.map((row) => row.statementId);
  _this.$rest
    .post(`/fund/statement/changeStatementType/${'Business'}`, statementIds)
    .then((data) => {
      if (data) {
        _this.$Message.success('修改成功！');
      }
      tableRefresh();
    })
    .catch((error) => {
      _this.$Message.error(error.message || '修改失败');
    });
}

const exportExcel = () => {
  _this.voList.exportExcel(true, '非业务流水.xlsx');
}

const tableRefresh = () => {
  _this.voList.refresh();
}

const _renderPayAnother = () => {
  return (
    <DataTable
      dataFormId="fund-NotBusinessStatementList"
      formReady={formReady}
      contextPath="after"
      params={{}}
      pageSize={20}
      autoScroll={true}
      distinctAutoSearch={true}
    />
  );
}
</script>
