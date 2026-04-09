<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["gkCompanyTabId"]);

const _this = getCurrentInstance().proxy;
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setItemSuffix('orgName', () => {
    return <DataTablePicker params={{ gkCompanyTabId: props.gkCompanyTabId }}
      dataFormId="collection-SelectParentCollOrgList" pageSize={10}
      title='选择上级部门'
      contextPath="after"
      onOk={(e, row) => {
        row && voinfo.setData({
          orgId: row.id,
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
      <DetailInfo dataFormId="collection-CollUserSummary" formReady={formReady} contextPath="after" />
    </div>
  );
};
defineExpose({ save });
</script>
