<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import CompRecordDetailInfo from './CompRecordDetailInfo';

const _this = getCurrentInstance().proxy;

const props = defineProps(["id"]);
const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      selectBind: true,
      name: langData.base.appframe.system.detail,
      onClick: viewInfo,
    }
  ]);
};

const viewInfo = () => {
  const selectedRow = _this.volist.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  _this.$openModal(<CompRecordDetailInfo id={selectedRow.id} />, {
    defaultButton: false,
    title: "历史信息详情",
    refresh: tableRefresh,
  });
};

const tableRefresh = () => {
  _this.volist.refresh();
};
const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-CollCompOptReordBasicList"
        formReady={formReady}
        contextPath="after"
        params={{ id: props.id, }}
      />
    </div>
  );
};
defineExpose({
  tableRefresh
});
</script>
