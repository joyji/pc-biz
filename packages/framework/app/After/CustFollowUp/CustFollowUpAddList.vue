<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const _this = getCurrentInstance().proxy;
const formReady = async (volist) => {
  _this.volist = volist;
};

const save = () => {
  const selectedRow = _this.volist.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.error("请至少选择一条！");
    return;
  }
  return new Promise((resolve, reject) => {
    _this.volist.invoke('apply', selectedRow).then((res) => {
      resolve && resolve(res);
    }).catch((e) => {
      reject && reject(e);
    });
  });
};

// 获取项目经理名称
const getPmName = () => {
  const selectedRow = _this.volist.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.error("请至少选择一条！");
    return
  }
  return selectedRow.pmName;
}

const render = () => {
  return (
    <div>
      <DataTable
        dataFormId="custfollowup-CustFollowUpAddList"
        formReady={formReady}
        contextPath="after"
        pageSize={10}
      />
    </div>
  );
};
defineExpose({
  save,
  getPmName
});
</script>
