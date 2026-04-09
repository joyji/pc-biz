<template>
  <component :is="_renderPayAnother"></component>
</template>

<script lang="jsx" setup>


let _this = getCurrentInstance().proxy;

const props = defineProps({});

const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: "代付申请",
      type: "primary",
      icon: "Icon-Btn-Add-2",
      permissionCode: "B268",
      onClick: addPayAnother,
    },
  ]);
};

const dataReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnTemplate("viewDetail", (text, row, i) => {
    return <a onClick={() => viewDetail(row)}>{"查看明细"}</a>;
  });
};

const addPayAnother = () => {
  _this.voList.invoke("startWorkflow", {}).then((value) => {
    if (value) {
      _this.$flexTabs.open('代付申请详情', 'After/Fund/PayAnother/PayAnotherApplyProcessor', {
        record: { taskId: value }, preId: _this.$param().__id
      });
      tableRefresh && tableRefresh();
    }
  }).catch((error) => {
    _this.$Message.error(error.message || error);
  });
};

const viewDetail = (row) => {
  if (row) {
    if (row.migrationFlag === 'Y') {
      _this.$Message.error('迁移数据不支持查看详情！');
      return;
    }

    _this.voList.invoke("getTaskId", { ...row }).then((value) => {
      if (value) {
        const record = {
          taskId: value
        };
        _this.$flexTabs.open(`代付申请详情`, "Common/Workflow/TaskProcess/HistTaskPage", {
          record,
          preId: _this.$param().__id,
        });
      }
    }).catch((error) => {
      _this.$Message.error(error.message || error);
    });
  }
};

const tableRefresh = () => {
  _this.voList.refresh();
};

const _renderPayAnother = () => {
  return (
    <DataTable
      dataFormId="fund-PayAnotherList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      pageSize={20}
      params={{}}
      autoScroll={true}
    />
  );
};
</script>
