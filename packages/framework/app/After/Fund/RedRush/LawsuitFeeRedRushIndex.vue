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
      name: '发起红冲',
      type: 'primary',
      selectBind: true,
      permissionCode: "B434",
      onClick: startRedRush,
    },
  ]);
}

const startRedRush = () => {
  const row = _this.voList.getSelectedRow();

  _this.$rest.post(`/fund/redrush/isRedRushingByLawsuit/${row.caseId}`, {}, null, 'after').then((data) => {
    if (data.code === '00000000') {
      _this.voList.invoke('startWorkflow', row).then((value) => {
        if (value) {
          _this.$flexTabs.open('诉讼费红冲详情', 'After/Fund/RedRush/LawsuitFeeRedRushApplyProcessor', {
            record: { taskId: value }, preId: _this.$param().__id
          });
          tableRefresh && tableRefresh();
        }
      }).catch((error) => {
        _this.$Modal.info({ content: error.message || error });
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
      dataFormId="fund-LawsuitFeeRedRushList"
      formReady={formReady}
      contextPath="after"
      params={{}}
      pageSize={20}
      autoScroll={true}
    />
  );
}
</script>
