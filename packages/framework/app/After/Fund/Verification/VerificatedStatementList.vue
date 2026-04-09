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
    // {
    //   name: '取消领入保证金池',
    //   type: 'primary',
    //   icon: 'Icon-Btn-Add-2',
    //   permissionCode: "B263",
    //   // onClick: addPayAnother,
    // },
    {
      name: "导出Excel",
      type: 'secondary',
      icon: "Icon-Btn-Download-4",
      permissionCode: "B264",
      onClick: exportExcel,
    },
  ]);
};

const exportExcel = () => {
  _this.voList.exportExcel(true, "已核销流水.xlsx");
};

const _renderPayAnother = () => {
  return (
    <DataTable
      dataFormId="fund-VerificatedStatementList"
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
