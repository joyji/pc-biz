<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["id", "gkCompanyTabId", "collCompId"]);

const _this = getCurrentInstance().proxy;
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setItemSuffix('parentName', () => {
    return <DataTablePicker params={{ type: "info", id: props.id, gkCompanyTabId: props.gkCompanyTabId }}
      dataFormId="collection-SelectParentCollOrgList" pageSize={10}
      title='选择上级部门'
      contextPath="after"
      onOk={(e, row) => {
        row && voinfo.setData({
          parentName: row.name,
          parentSortCode: row.sortCode,
          parentLevelCode: row.levelCode,
          parentFullName: row.fullName,
          parentChildCount: row.childCount
        });
      }} />;
  });

  _this.voinfo.setItemSuffix('orgHeader', () => {
    return <DataTablePicker params={{ id: props.id }}
      dataFormId="collection-SelectOrgHeaderList" pageSize={10}
      title='选择负责人'
      contextPath="after"
      onOk={(e, row) => {
        row && voinfo.setData({
          orgHeader: row.id
        });
      }} />;
  });
  _this.voinfo.setValue("gkCompanyTabId", props.gkCompanyTabId);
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
      <DetailInfo dataFormId="collection-DepartmentInfo" formReady={formReady} contextPath="after"
        params={{ id: props.id }} />
    </div>
  );
};
defineExpose({ save });
</script>
