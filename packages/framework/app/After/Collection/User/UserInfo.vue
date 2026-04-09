<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["id", "gkCompanyTabId", "collCompId"]);

const _this = getCurrentInstance().proxy;
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setItemSuffix('orgName', () => {
    return <DataTablePicker params={{ gkCompanyTabId: props.gkCompanyTabId }}
      dataFormId="collection-SelectBelongCollOrgList" pageSize={10}
      title='选择上级部门'
      contextPath="after"
      onOk={(e, row) => {
        row && voinfo.setData({
          departmentId: row.id,
          orgName: row.name
        });
      }} />;
  });

};
const save = () => {
  return new Promise((resolve, reject) => {
    _this.voinfo
      .saveData()
      .then((res) => {
        resolve && resolve(res);
      })
      .catch((e) => {
        reject && reject(e);
      });
  });
};
const render = () => {
  return (
    <div>
      <DetailInfo dataFormId="collection-CollUserInfo" formReady={formReady} contextPath="after"
        params={{ id: props.id }} />
    </div>
  );
};
defineExpose({ save });
</script>
