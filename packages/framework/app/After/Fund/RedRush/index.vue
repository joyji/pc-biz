<template>
  <component :is="_renderPayAnother"></component>
</template>

<script lang="jsx" setup>


let _this = getCurrentInstance().proxy;

const props = defineProps({});
const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: '发起红冲',
      type: 'primary',
      selectBind: true,
      permissionCode: "B267",
      onClick: startRedRush,
    },
  ]);
}

const startRedRush = () => {
  const row = _this.voList.getSelectedRow();

  _this.$rest.post(`/fund/redrush/isRedRushing/${row.contractId}`, {}, null, 'after').then((data) => {
    if (data.code === '00000000') {
      _this.$rest.post(`/fund/redrush/startFlow/${row.contractId}`, {}, null, 'after').then((value) => {
        if (value.code === '00000000') {
          _this.$flexTabs.open('款项红冲详情', 'After/Fund/RedRush/RedRushApplyProcessor', {
            record: { taskId: value.data }, preId: _this.$param().__id
          });
          tableRefresh && tableRefresh();
        }
      }).catch((error) => {
        _this.$Message.error({ content: error.message || error });
      });
    } else {
      _this.$Message.error(data.msg);
    }
  }).catch((error) => {
    _this.$Message.error(error.message || '红冲失败');
  });
}

const tableRefresh = () => {
  _this.voList.refresh();
}

const _renderPayAnother = () => {
  return (
    <DataTable
      dataFormId="fund-ScheduleRedRushList"
      formReady={formReady}
      contextPath="after"
      params={{}}
      pageSize={20}
      autoScroll={true}
    />
  );
}
</script>
