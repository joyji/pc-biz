<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const attrs = useAttrs();

const props = defineProps(["flexTabs", "rest"])
const _this = getCurrentInstance().proxy;

const state = reactive({});

const formReady = (dataTable) => {
  _this.volist = dataTable;
  _this.volist.addButton([{
    name: langData.base.appframe.common.add,
    onClick: addTask,
    icon: 'Icon-Btn-Add-2',
    type: 'primary'
  }, {
    name: langData.base.app.customer.details,
    onClick: taskDetails,
    selectBind: true,
    type: 'primary'
  }, {
    name: langData.base.appframe.common.delete,
    onClick: deleteTask,
    selectBind: true,
    type: 'primary'
  }]);
}
const dataReady = (dlist) => {
  _this.volist = dlist;
}
const addTask = () => {
  _this.$flexTabs.open('任务配置基本信息', 'Common/TodoTask/ConfTask/ConfTaskInfo', {});
}
const taskDetails = () => {
  const row = _this.volist.getSelectedRow();
  _this.$flexTabs.open('任务配置基本信息', 'Common/TodoTask/ConfTask/ConfTaskInfo', {
    id: row.id,
    taskCode: row.taskCode
  });
}
const deleteTask = () => {
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: langData.base.appframe.common.areYouSureToDelete,
    onOk: () => {
      const row = _this.volist.getSelectedRow();
      _this.volist.deleteRow(row);
    }
  });
}

const render = () => {
  return <DataTable
      dataFormId="configuration-ConfTaskList"
      formReady={formReady}
      dataReady={dataReady}
      autoScroll={true}
      contextPath={"workflow"}
  />;
}

</script>
<style lang='less'>

</style>
